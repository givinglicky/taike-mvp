import 'package:flutter/material.dart';
import 'package:taike_app/screens/chat_list_screen.dart';
import 'package:taike_app/screens/contacts_screen.dart';
import 'package:lucide_icons/lucide_icons.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _selectedIndex = 0;

  final List<Widget> _screens = [
    const ChatListScreen(),
    const ContactsScreen(),
    const Center(child: Text("發現 (開發中)")),
    const Center(child: Text("我 (開發中)")),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _screens[_selectedIndex],
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _selectedIndex,
        onTap: (index) {
          setState(() {
            _selectedIndex = index;
          });
        },
        type: BottomNavigationBarType.fixed,
        selectedItemColor: const Color(0xFF5D5FEF),
        unselectedItemColor: Colors.grey,
        items: const [
          BottomNavigationBarItem(icon: Icon(LucideIcons.messageSquare), label: '台客'),
          BottomNavigationBarItem(icon: Icon(LucideIcons.users), label: '通訊錄'),
          BottomNavigationBarItem(icon: Icon(LucideIcons.compass), label: '發現'),
          BottomNavigationBarItem(icon: Icon(LucideIcons.user), label: '我'),
        ],
      ),
    );
  }
}
