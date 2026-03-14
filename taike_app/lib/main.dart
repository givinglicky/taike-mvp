import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:taike_app/screens/main_screen.dart';
import 'package:taike_app/services/chat_service.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => ChatService()),
      ],
      child: const TaiKeApp(),
    ),
  );
}

class TaiKeApp extends StatelessWidget {
  const TaiKeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '台客-MVP',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF5D5FEF)),
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF8F9FA),
      ),
      home: const MainScreen(),
    );
  }
}
