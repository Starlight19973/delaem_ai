from fastapi import APIRouter, Depends, status, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict
from ....core.database import get_db, async_session_maker
from ....core.security import decode_token
from ....models.user import User
from ....schemas.message import (
    MessageCreate, MessageResponse,
    ConversationListResponse, ConversationDetailResponse
)
from ....services import message_service
from ...deps import get_current_user

router = APIRouter(prefix="/messages", tags=["Messages"])


# WebSocket connection manager (инфраструктура, не бизнес-логика)
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: int):
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: int):
        if user_id in self.active_connections:
            await self.active_connections[user_id].send_json(message)


manager = ConnectionManager()


@router.websocket("/ws/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str):
    payload = decode_token(token)

    if not payload:
        await websocket.close(code=4001)
        return

    user_id = int(payload.get("sub"))
    await manager.connect(websocket, user_id)

    try:
        while True:
            data = await websocket.receive_json()

            if data.get("type") == "message":
                async with async_session_maker() as db:
                    result = await message_service.create_ws_message(
                        db, data.get("conversation_id"), user_id, data.get("content")
                    )

                    if result:
                        message, other_user_id = result
                        message_data = {
                            "type": "new_message",
                            "message": {
                                "id": message.id,
                                "conversation_id": message.conversation_id,
                                "sender_id": message.sender_id,
                                "content": message.content,
                                "is_read": message.is_read,
                                "created_at": message.created_at.isoformat()
                            }
                        }
                        await manager.send_personal_message(message_data, user_id)
                        await manager.send_personal_message(message_data, other_user_id)

    except WebSocketDisconnect:
        manager.disconnect(user_id)


@router.get("/conversations", response_model=List[ConversationListResponse])
async def get_my_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await message_service.get_user_conversations(db, current_user.id)


@router.get("/conversations/{conversation_id}", response_model=ConversationDetailResponse)
async def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await message_service.get_conversation_detail(db, conversation_id, current_user.id)


@router.post("/conversations/{conversation_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    conversation_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await message_service.send_message(db, conversation_id, current_user.id, message_data.content)


@router.put("/read/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def mark_as_read(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    await message_service.mark_conversation_as_read(db, conversation_id, current_user.id)
