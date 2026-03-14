import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:web_socket_channel/web_socket_channel.dart';
import 'package:http/http.dart' as http;
import '../models/message.dart';
import '../models/memory.dart';

class ChatService with ChangeNotifier {
  final String serverUrl = "http://10.0.2.2:3000";
  final String wsUrl = "ws://10.0.2.2:3000";

  List<Message> _messages = [];
  List<Memory> _memories = [];
  WebSocketChannel? _channel;
  bool _isConnected = false;

  List<Message> get messages => _messages;
  List<Memory> get memories => _memories;
  bool get isConnected => _isConnected;

  ChatService() {
    fetchHistory();
    fetchMemories();
    connectWebSocket();
  }

  Future<void> fetchHistory() async {
    try {
      final response = await http.get(Uri.parse("$serverUrl/api/messages"));
      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        _messages = data.map((m) => Message.fromJson(m)).toList();
        notifyListeners();
      }
    } catch (e) {
      debugPrint("Error fetching history: $e");
    }
  }

  Future<void> fetchMemories() async {
    try {
      final response = await http.get(Uri.parse("$serverUrl/api/memories"));
      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        _memories = data.map((m) => Memory.fromJson(m)).toList();
        notifyListeners();
      }
    } catch (e) {
      debugPrint("Error fetching memories: $e");
    }
  }

  Future<void> addMemory(String content, {String category = 'fact'}) async {
    try {
      final response = await http.post(
        Uri.parse("$serverUrl/api/memories"),
        headers: {"Content-Type": "application/json"},
        body: jsonEncode({
          "category": category,
          "content": content,
          "importance": 1,
        }),
      );
      if (response.statusCode == 200) {
        fetchMemories(); // 重新整理記憶清單
      }
    } catch (e) {
      debugPrint("Error adding memory: $e");
    }
  }

  void connectWebSocket() {
    try {
      _channel = WebSocketChannel.connect(Uri.parse(wsUrl));
      _isConnected = true;
      
      _channel!.stream.listen((data) {
        final newMessage = Message.fromJson(jsonDecode(data));
        _messages.add(newMessage);
        notifyListeners();
      }, onError: (err) {
        _isConnected = false;
        notifyListeners();
        debugPrint("WS Error: $err");
      }, onDone: () {
        _isConnected = false;
        notifyListeners();
      });
    } catch (e) {
      _isConnected = false;
      debugPrint("WS Connection Error: $e");
    }
  }

  void sendMessage(String content, {String type = 'text'}) {
    if (_channel != null && _isConnected) {
      final msg = {
        "sender": "Me",
        "content": content,
        "type": type,
      };
      _channel!.sink.add(jsonEncode(msg));
    }
  }

  @override
  void dispose() {
    _channel?.sink.close();
    super.dispose();
  }
}
