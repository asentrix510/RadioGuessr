import json
from typing import Dict, List
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(tags=["multiplayer"])


class RoomConnectionManager:
    def __init__(self):
        # room_code -> list of active WebSockets
        self.active_rooms: Dict[str, List[WebSocket]] = {}

    async def connect(self, room_code: str, websocket: WebSocket):
        await websocket.accept()
        if room_code not in self.active_rooms:
            self.active_rooms[room_code] = []
        self.active_rooms[room_code].append(websocket)

    def disconnect(self, room_code: str, websocket: WebSocket):
        if room_code in self.active_rooms:
            if websocket in self.active_rooms[room_code]:
                self.active_rooms[room_code].remove(websocket)
            if not self.active_rooms[room_code]:
                del self.active_rooms[room_code]

    async def broadcast(self, room_code: str, sender: WebSocket, message: dict):
        if room_code in self.active_rooms:
            data = json.dumps(message)
            for connection in self.active_rooms[room_code]:
                if connection != sender:
                    try:
                        await connection.send_text(data)
                    except Exception:
                        pass


manager = RoomConnectionManager()


@router.websocket("/ws/multiplayer/{room_code}")
async def websocket_room_endpoint(websocket: WebSocket, room_code: str):
    clean_code = room_code.upper()
    await manager.connect(clean_code, websocket)
    try:
        while True:
            raw_text = await websocket.receive_text()
            try:
                event_data = json.loads(raw_text)
                await manager.broadcast(clean_code, websocket, event_data)
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(clean_code, websocket)
