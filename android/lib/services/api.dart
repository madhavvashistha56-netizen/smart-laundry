import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../config.dart';

class Api {
  static String? token;

  static Future<void> loadToken() async {
    final p = await SharedPreferences.getInstance();
    token = p.getString('token');
  }

  static Future<Map<String, dynamic>> request(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
  }) async {
    if (token == null) {
      await loadToken();
    }

    final headers = <String, String>{
      'Content-Type': 'application/json',
      if (token != null && token!.isNotEmpty) 'Authorization': 'Bearer $token',
    };

    final uri = Uri.parse('${AppConfig.apiBase}$path');
    late http.Response r;

    if (method == 'POST') {
      r = await http.post(uri, headers: headers, body: jsonEncode(body ?? {}));
    } else if (method == 'PATCH') {
      r = await http.patch(uri, headers: headers, body: jsonEncode(body ?? {}));
    } else {
      r = await http.get(uri, headers: headers);
    }

    dynamic decoded;
    if (r.body.isNotEmpty) {
      try {
        decoded = jsonDecode(r.body);
      } catch (_) {
        decoded = {'raw': r.body};
      }
    } else {
      decoded = <String, dynamic>{};
    }

    if (r.statusCode < 200 || r.statusCode >= 300) {
      final msg = decoded is Map && decoded['error'] != null
          ? decoded['error'].toString()
          : 'Request failed (${r.statusCode})';
      throw Exception(msg);
    }

    if (decoded is Map<String, dynamic>) return decoded;
    return {'data': decoded};
  }

  static Future<void> saveToken(String value) async {
    token = value;
    final p = await SharedPreferences.getInstance();
    await p.setString('token', value);
  }

  static Future<void> logout() async {
    token = null;
    final p = await SharedPreferences.getInstance();
    await p.remove('token');
  }
}
