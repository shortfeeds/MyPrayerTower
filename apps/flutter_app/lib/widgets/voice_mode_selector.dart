import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../core/theme/app_theme.dart';

class VoiceModeSelector extends StatefulWidget {
  const VoiceModeSelector({super.key});

  @override
  State<VoiceModeSelector> createState() => _VoiceModeSelectorState();
}

class _VoiceModeSelectorState extends State<VoiceModeSelector> {
  static const _key = 'mpt_voice_mode';
  String _mode = 'female';

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      final saved = prefs.getString(_key);
      if (saved != null && mounted) setState(() => _mode = saved);
    });
  }

  Future<void> _select(String m) async {
    setState(() => _mode = m);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, m);
  }

  @override
  Widget build(BuildContext context) {
    const options = [
      ('male', 'Calm Male'),
      ('female', 'Gentle Female'),
      ('silent', 'Silent Chime'),
    ];
    return Wrap(
      spacing: 8,
      runSpacing: 6,
      children: options.map((o) {
        final selected = _mode == o.$1;
        return ChoiceChip(
          selected: selected,
          selectedColor: AppTheme.sacredGold,
          backgroundColor: AppTheme.marianNavySurface,
          label: Text(
            o.$2,
            style: GoogleFonts.inter(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: selected ? const Color(0xFF090E18) : AppTheme.textPrimary,
            ),
          ),
          onSelected: (_) => _select(o.$1),
        );
      }).toList(),
    );
  }
}
