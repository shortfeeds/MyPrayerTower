import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:http/http.dart' as http;
import 'package:lucide_icons/lucide_icons.dart';
import '../core/theme/app_theme.dart';

class GlobalFeastBanner extends StatefulWidget {
  const GlobalFeastBanner({super.key});

  @override
  State<GlobalFeastBanner> createState() => _GlobalFeastBannerState();
}

class _GlobalFeastBannerState extends State<GlobalFeastBanner> {
  String? _title;
  String _ctaLabel = 'Pray Now';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await http
          .get(Uri.parse('https://www.myprayertower.com/api/feast-banner'))
          .timeout(const Duration(seconds: 5));
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        final banner = data['banner'];
        if (banner is Map && banner['enabled'] == true && (banner['title']?.toString().isNotEmpty ?? false)) {
          if (mounted) {
            setState(() {
              _title = banner['title'].toString();
              _ctaLabel = banner['ctaLabel']?.toString() ?? 'Pray Now';
            });
          }
        }
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    if (_title == null) return const SizedBox.shrink();
    return Container(
      margin: const EdgeInsets.fromLTRB(20, 12, 20, 0),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFF2A1D08), Color(0xFF412D0B)]),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.45)),
      ),
      child: Row(
        children: [
          const Icon(LucideIcons.sparkles, size: 16, color: AppTheme.goldLight),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              _title!,
              style: GoogleFonts.inter(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white),
            ),
          ),
          TextButton(
            onPressed: () => context.push('/rosary-room'),
            child: Text(_ctaLabel, style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w800, color: AppTheme.goldLight)),
          ),
        ],
      ),
    );
  }
}
