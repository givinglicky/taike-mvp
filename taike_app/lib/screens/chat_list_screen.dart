import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../services/chat_service.dart';
import 'chat_room_screen.dart';

class ChatListScreen extends StatelessWidget {
  const ChatListScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("台客", style: TextStyle(fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        elevation: 0.5,
      ),
      body: Column(
        children: [
          // 搜尋列
          Padding(
            padding: const EdgeInsets.all(12.0),
            child: TextField(
              decoration: InputDecoration(
                hintText: "搜尋",
                prefixIcon: const Icon(LucideIcons.search, size: 18),
                fillColor: Colors.grey[200],
                filled: true,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: BorderSide.none,
                ),
                contentPadding: const EdgeInsets.symmetric(vertical: 0),
              ),
            ),
          ),
          
          // 聊天清單
          Expanded(
            child: Consumer<ChatService>(
              builder: (context, chatService, child) {
                return ListView(
                  children: [
                    _buildChatItem(
                      context,
                      name: "小美",
                      avatar: "https://picsum.photos/seed/xiaomei/100/100",
                      lastMsg: chatService.messages.isNotEmpty 
                          ? chatService.messages.last.content 
                          : "晚上一起吃飯嗎？",
                      time: "18:30",
                      unread: 2,
                    ),
                    _buildChatItem(
                      context,
                      name: "阿明",
                      avatar: "https://picsum.photos/seed/aming/100/100",
                      lastMsg: "這是一條模擬的消息...",
                      time: "昨天",
                    ),
                  ],
                );
              },
            ),
          ),

          // 快速發送列 (對應 React Web 版底部)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: Color(0xFFF1F1F1))),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Container(
                    decoration: BoxDecoration(
                      color: Colors.grey[100],
                      borderRadius: BorderRadius.circular(20),
                    ),
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    child: const TextField(
                      decoration: InputDecoration(
                        hintText: "快速發送給 小美...",
                        border: InputBorder.none,
                        icon: Icon(LucideIcons.messageSquare, size: 16, color: Colors.grey),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildChatItem(BuildContext context, {
    required String name,
    required String avatar,
    required String lastMsg,
    required String time,
    int unread = 0,
  }) {
    return ListTile(
      leading: Stack(
        children: [
          CircleAvatar(
            backgroundImage: NetworkImage(avatar),
            radius: 26,
          ),
          if (unread > 0)
            Positioned(
              right: 0,
              top: 0,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: const BoxDecoration(color: Colors.red, shape: BoxScheme.circle),
                child: Text(
                  unread.toString(),
                  style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                ),
              ),
            ),
        ],
      ),
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.w600)),
      subtitle: Text(lastMsg, maxLines: 1, overflow: TextOverflow.ellipsis),
      trailing: Text(time, style: const TextStyle(color: Colors.grey, fontSize: 12)),
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => ChatRoomScreen(
              userName: name,
              avatar: avatar,
            ),
          ),
        );
      },
    );
  }
}
