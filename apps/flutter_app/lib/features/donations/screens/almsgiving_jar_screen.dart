import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_theme.dart';

class AlmsgivingJarScreen extends StatefulWidget {
  const AlmsgivingJarScreen({super.key});

  @override
  State<AlmsgivingJarScreen> createState() => _AlmsgivingJarScreenState();
}

class _AlmsgivingJarScreenState extends State<AlmsgivingJarScreen> {
  static const _storageKey = 'mpt_almsgiving_jar';
  final List<Map<String, dynamic>> _entries = [];
  final _labelCtrl = TextEditingController();
  final _amountCtrl = TextEditingController(text: '5');

  static const _presets = [
    ('Skipped Coffee', 4.0),
    ('Fasting Meal', 10.0),
    ('Skipped Treat', 5.0),
    ('Entertainment Fast', 15.0),
  ];

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _labelCtrl.dispose();
    _amountCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw != null) {
      final decoded = jsonDecode(raw);
      if (decoded is List && mounted) {
        setState(() {
          _entries.clear();
          _entries.addAll(decoded.cast<Map<String, dynamic>>());
        });
      }
    }
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_storageKey, jsonEncode(_entries));
  }

  void _addEntry(String label, double amount) {
    if (label.trim().isEmpty || amount <= 0) return;
    setState(() {
      _entries.insert(0, {
        'id': DateTime.now().millisecondsSinceEpoch.toString(),
        'label': label.trim(),
        'amount': amount,
      });
    });
    _save();
  }

  @override
  Widget build(BuildContext context) {
    final total = _entries.fold<double>(0, (s, e) => s + ((e['amount'] as num?)?.toDouble() ?? 0));

    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Almsgiving Sacrifice Jar', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Container(
            padding: const EdgeInsets.all(22),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.45)),
            ),
            child: Column(
              children: [
                Text(
                  'CURRENT JAR BALANCE',
                  style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w700, color: AppTheme.goldLight, letterSpacing: 1.5),
                ),
                const SizedBox(height: 8),
                Text(
                  '\$${total.toStringAsFixed(2)}',
                  style: GoogleFonts.inter(fontSize: 40, fontWeight: FontWeight.w900, color: Colors.white),
                ),
                const SizedBox(height: 6),
                Text(
                  '${_entries.length} recorded sacrifice${_entries.length == 1 ? '' : 's'}',
                  style: GoogleFonts.inter(fontSize: 12, color: AppTheme.textSecondary),
                ),
                if (total > 0) ...[
                  const SizedBox(height: 14),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () => launchUrl(
                        Uri.parse('https://www.myprayertower.com/almsgiving'),
                        mode: LaunchMode.externalApplication,
                      ),
                      icon: const Icon(LucideIcons.heartHandshake, size: 16),
                      label: Text('Empty Jar & Give \$${total.toStringAsFixed(2)}'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.sacredGold,
                        foregroundColor: const Color(0xFF090E18),
                        padding: const EdgeInsets.symmetric(vertical: 13),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 18),
          Text('Log a Daily Sacrifice', style: GoogleFonts.cinzel(fontSize: 15, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: _presets.map((p) => ActionChip(
                  backgroundColor: AppTheme.marianNavySurface,
                  label: Text('${p.$1} (+\$${p.$2.toInt()})', style: GoogleFonts.inter(color: Colors.white, fontSize: 12)),
                  onPressed: () => _addEntry(p.$1, p.$2),
                )).toList(),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                flex: 2,
                child: TextField(
                  controller: _labelCtrl,
                  style: const TextStyle(color: Colors.white, fontSize: 13),
                  decoration: InputDecoration(
                    hintText: 'Custom sacrifice...',
                    hintStyle: TextStyle(color: AppTheme.textSecondary),
                    filled: true,
                    fillColor: AppTheme.marianNavySurface,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                width: 72,
                child: TextField(
                  controller: _amountCtrl,
                  keyboardType: TextInputType.number,
                  style: const TextStyle(color: Colors.white, fontSize: 13),
                  decoration: InputDecoration(
                    prefixText: '\$',
                    filled: true,
                    fillColor: AppTheme.marianNavySurface,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              ElevatedButton(
                onPressed: () {
                  final amt = double.tryParse(_amountCtrl.text) ?? 0;
                  _addEntry(_labelCtrl.text, amt);
                  _labelCtrl.clear();
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.sacredGold,
                  foregroundColor: const Color(0xFF090E18),
                ),
                child: const Text('Add'),
              ),
            ],
          ),
          const SizedBox(height: 18),
          ..._entries.map((e) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: AppTheme.marianNavySurface,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(e['label']?.toString() ?? '', style: GoogleFonts.inter(color: Colors.white, fontSize: 13)),
                    Row(
                      children: [
                        Text('\$${((e['amount'] as num?)?.toDouble() ?? 0).toStringAsFixed(2)}',
                            style: GoogleFonts.inter(color: AppTheme.goldLight, fontWeight: FontWeight.w700)),
                        IconButton(
                          icon: const Icon(LucideIcons.trash2, size: 15, color: Colors.white54),
                          onPressed: () {
                            setState(() => _entries.removeWhere((x) => x['id'] == e['id']));
                            _save();
                          },
                        ),
                      ],
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}
