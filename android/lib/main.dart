import 'package:flutter/material.dart';
import 'screens/login_screen.dart';
void main() => runApp(const LaundryApp());
class LaundryApp extends StatelessWidget {
  const LaundryApp({super.key});
  @override Widget build(BuildContext context) => MaterialApp(
    title: 'FreshFold', debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0C766E)), useMaterial3: true),
    home: const LoginScreen(),
  );
}
