class Message {
  final int? id;
  final String sender;
  final String content;
  final String type; // 'text' or 'image'
  final DateTime timestamp;

  Message({
    this.id,
    required this.sender,
    required this.content,
    required this.type,
    required this.timestamp,
  });

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'],
      sender: json['sender'] ?? 'Unknown',
      content: json['content'] ?? '',
      type: json['type'] ?? 'text',
      timestamp: json['timestamp'] != null 
          ? DateTime.parse(json['timestamp']) 
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() => {
    'sender': sender,
    'content': content,
    'type': type,
  };
}
