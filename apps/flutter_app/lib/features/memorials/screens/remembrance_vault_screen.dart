import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_theme.dart';

class RemembranceVaultScreen extends StatefulWidget {
  const RemembranceVaultScreen({super.key});

  @override
  State<RemembranceVaultScreen> createState() => _RemembranceVaultScreenState();
}

class _RemembranceVaultScreenState extends State<RemembranceVaultScreen> {
  static const _key = 'mpt_remembrance_vault';
  final _nameCtrl = TextEditingController();
  final _dateCtrl = TextEditingController();
  List<Map<String, String>> _items = [];
  bool _remindersOn = true;

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      final raw = prefs.getString(_key);
      if (raw != null && mounted) {
        final decoded = jsonDecode(raw);
        if (decoded is List) {
          setState(() => _items = decoded.map((e) => Map<String, String>.from(e as Map)).toList());
        }
      }
    });
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _dateCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(_items));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Remembrance Vault', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.35)),
            ),
            child: Column(
              children: [
                TextField(
                  controller: _nameCtrl,
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Loved One’s Name *',
                    hintStyle: TextStyle(color: AppTheme.textSecondary),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _dateCtrl,
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Anniversary Date (YYYY-MM-DD)',
                    hintStyle: TextStyle(color: AppTheme.textSecondary),
                  ),
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  value: _remindersOn,
                  onChanged: (v) => setState(() => _remindersOn = v),
                  title: Text('1-Day Anniversary Alert', style: GoogleFonts.inter(fontSize: 12.5, color: Colors.white)),
                ),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () {
                      if (_nameCtrl.text.trim().isEmpty) return;
                      setState(() {
                        _items.insert(0, {'name': _nameCtrl.text.trim(), 'date': _dateCtrl.text.trim()});
                      });
                      _nameCtrl.clear();
                      _dateCtrl.clear();
                      _save();
                    },
                    style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
                    child: const Text('Save to Vault'),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          ..._items.map((it) => Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(color: AppTheme.marianNavySurface, borderRadius: BorderRadius.circular(14)),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(it['name'] ?? '', style: GoogleFonts.cinzel(fontSize: 15, fontWeight: FontWeight.w700, color: Colors.white)),
                          if ((it['date'] ?? '').isNotEmpty)
                            Text('Anniversary: ${it['date']}', style: GoogleFonts.inter(fontSize: 11.5, color: AppTheme.goldLight)),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(LucideIcons.flame, color: AppTheme.goldLight),
                      onPressed: () => context.push('/candles/light'),
                    ),
                  ],
                ),
              )),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: () => launchUrl(Uri.parse('https://www.myprayertower.com/remembrance-vault'), mode: LaunchMode.externalApplication),
            icon: const Icon(LucideIcons.award, size: 15, color: AppTheme.goldLight),
            label: const Text('Star of Bethlehem / All Souls Plaque (\$25–\$100)'),
          ),
        ],
      ),
    );
  }
}
