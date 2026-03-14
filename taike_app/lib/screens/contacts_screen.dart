import 'package:lucide_icons/lucide_icons.dart';
import '../models/contact.dart';
import 'chat_room_screen.dart';
import 'family_link_screen.dart';

class ContactsScreen extends StatefulWidget {
  const ContactsScreen({super.key});

  @override
  State<ContactsScreen> createState() => _ContactsScreenState();
}

class _ContactsScreenState extends State<ContactsScreen> {
  final ScrollController _scrollController = ScrollController();
  final Map<String, GlobalKey> _groupKeys = {};
  String _searchQuery = "";
  double _pullDistance = 0;
  bool _isAtTop = true;

  @override
  void initState() {
    super.initState();
    for (var contact in MOCK_CONTACTS) {
      _groupKeys.putIfAbsent(contact.initial, () => GlobalKey());
    }
    _scrollController.addListener(() {
      if (_scrollController.offset <= 0) {
        if (!_isAtTop) setState(() => _isAtTop = true);
      } else {
        if (_isAtTop) setState(() => _isAtTop = false);
      }
    });
  }

  void _scrollToInitial(String initial) {
    final key = _groupKeys[initial];
    if (key != null && key.currentContext != null) {
      Scrollable.ensureVisible(
        key.currentContext!,
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  void _triggerSecondFloor() {
    Navigator.push(
      context,
      PageRouteBuilder(
        pageBuilder: (context, animation, secondaryAnimation) => const FamilyLinkScreen(),
        transitionsBuilder: (context, animation, secondaryAnimation, child) {
          const begin = Offset(0.0, -1.0);
          const end = Offset.zero;
          const curve = Curves.easeOutCubic;
          var tween = Tween(begin: begin, end: end).chain(CurveTween(curve: curve));
          return SlideTransition(position: animation.drive(tween), child: child);
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final Map<String, List<Contact>> groupedContacts = {};
    final filteredContacts = MOCK_CONTACTS.where(
      (c) => c.name.toLowerCase().contains(_searchQuery.toLowerCase()),
    ).toList();

    for (var contact in filteredContacts) {
      groupedContacts.putIfAbsent(contact.initial, () => []).add(contact);
    }
    final sortedInitials = groupedContacts.keys.toList()..sort();

    return Scaffold(
      backgroundColor: Colors.white,
      body: Stack(
        children: [
          // 下拉驚喜提示 (指標)
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            child: Container(
              height: _pullDistance.clamp(0, 150),
              alignment: Alignment.center,
              child: Opacity(
                opacity: (_pullDistance / 120).clamp(0, 1),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      _pullDistance > 120 ? LucideIcons.chevronDown : LucideIcons.chevronUp,
                      color: Colors.grey,
                      size: 20,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _pullDistance > 120 ? "放開進入二樓" : "下拉探索驚喜",
                      style: const TextStyle(color: Colors.grey, fontSize: 12, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
            ),
          ),

          // 主內容
          GestureDetector(
            onVerticalDragUpdate: (details) {
              if (_isAtTop && details.delta.dy > 0) {
                setState(() {
                  _pullDistance += details.delta.dy * 0.5; // 阻尼感
                });
              } else if (_pullDistance > 0 && details.delta.dy < 0) {
                setState(() {
                  _pullDistance += details.delta.dy;
                  if (_pullDistance < 0) _pullDistance = 0;
                });
              }
            },
            onVerticalDragEnd: (details) {
              if (_pullDistance > 120) {
                _triggerSecondFloor();
              }
              setState(() => _pullDistance = 0);
            },
            child: Transform.translate(
              offset: Offset(0, _pullDistance),
              child: Column(
                children: [
                  AppBar(
                    title: const Text("通訊錄", style: TextStyle(fontWeight: FontWeight.bold)),
                    backgroundColor: Colors.white,
                    elevation: 0.5,
                    actions: [
                      IconButton(
                        icon: const Icon(LucideIcons.userPlus, color: Colors.black),
                        onPressed: () {},
                      ),
                    ],
                  ),
                  Expanded(
                    child: Stack(
                      children: [
                        Column(
                          children: [
                            // 搜尋欄
                            Padding(
                              padding: const EdgeInsets.all(12.0),
                              child: TextField(
                                onChanged: (val) => setState(() => _searchQuery = val),
                                decoration: InputDecoration(
                                  hintText: "搜尋",
                                  prefixIcon: const Icon(LucideIcons.search, size: 18),
                                  fillColor: Colors.grey[100],
                                  filled: true,
                                  border: OutlineInputBorder(
                                    borderRadius: BorderRadius.circular(10),
                                    borderSide: BorderSide.none,
                                  ),
                                  contentPadding: EdgeInsets.zero,
                                ),
                              ),
                            ),
                            if (_searchQuery.isEmpty)
                              ListTile(
                                leading: Container(
                                  width: 40,
                                  height: 40,
                                  decoration: BoxDecoration(
                                    color: Colors.orange,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Icon(LucideIcons.userPlus, color: Colors.white, size: 24),
                                ),
                                title: const Text("新的朋友", style: TextStyle(fontWeight: FontWeight.w500)),
                                onTap: () {},
                              ),
                            const Divider(height: 1, color: Color(0xFFF1F1F1)),
                            Expanded(
                              child: ListView.builder(
                                controller: _scrollController,
                                itemCount: sortedInitials.length,
                                itemBuilder: (context, index) {
                                  final initial = sortedInitials[index];
                                  final group = groupedContacts[initial]!;
                                  return Column(
                                    key: _groupKeys[initial],
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Container(
                                        width: double.infinity,
                                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                                        color: const Color(0xFFF7F7F7),
                                        child: Text(
                                          initial,
                                          style: const TextStyle(color: Colors.grey, fontSize: 12, fontWeight: FontWeight.bold),
                                        ),
                                      ),
                                      ...group.map((contact) => ListTile(
                                        leading: CircleAvatar(backgroundImage: NetworkImage(contact.avatar), radius: 20),
                                        title: Text(contact.name, style: const TextStyle(fontWeight: FontWeight.w500)),
                                        onTap: () {
                                          Navigator.push(context, MaterialPageRoute(builder: (context) => ChatRoomScreen(userName: contact.name, avatar: contact.avatar)));
                                        },
                                      )),
                                    ],
                                  );
                                },
                              ),
                            ),
                          ],
                        ),
                        // 右側字母導航欄
                        Positioned(
                          right: 4,
                          top: 100,
                          bottom: 100,
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split("").map((letter) {
                              final hasData = sortedInitials.contains(letter);
                              return GestureDetector(
                                onTap: hasData ? () => _scrollToInitial(letter) : null,
                                child: Container(
                                  padding: const EdgeInsets.all(2),
                                  child: Text(
                                    letter,
                                    style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: hasData ? const Color(0xFF5D5FEF) : Colors.grey[300]),
                                  ),
                                ),
                              );
                            }).toList(),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
