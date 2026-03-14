class Memory {
  final int? id;
  final String category;
  final String content;
  final int importance;
  final DateTime timestamp;

  const Memory({
    this.id,
    required this.category,
    required this.content,
    required this.importance,
    required this.timestamp,
  });

  factory Memory.fromJson(Map<String, dynamic> json) {
    return Memory(
      id: json['id'],
      category: json['category'] ?? 'fact',
      content: json['content'] ?? '',
      importance: json['importance'] ?? 1,
      timestamp: json['timestamp'] != null 
          ? DateTime.parse(json['timestamp']) 
          : DateTime.now(),
    );
  }
}
