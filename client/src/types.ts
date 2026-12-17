export interface User { id: string; username: string; color: string }
export interface Room { _id: string; name: string; description: string }
export interface Message {
  _id: string; room: string; username: string; color: string; text: string; createdAt: string;
}
export interface OnlineUser { username: string; color: string }
