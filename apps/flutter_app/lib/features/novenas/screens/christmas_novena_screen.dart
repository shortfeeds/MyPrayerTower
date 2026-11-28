import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';
import '../../../widgets/voice_mode_selector.dart';

class ChristmasNovenaScreen extends StatefulWidget {
  const ChristmasNovenaScreen({super.key});

  @override
  State<ChristmasNovenaScreen> createState() => _ChristmasNovenaScreenState();
}

class _ChristmasNovenaScreenState extends State<ChristmasNovenaScreen> {
  static const _key = 'mpt_st_andrew_beads';
  int _beads = 0;

  static const _antiphons = [
    ('Dec 17 • O Sapientia', 'O Wisdom of our God Most High, come to teach us the path of knowledge!'),
    ('Dec 18 • O Adonai', 'O Leader of the House of Israel, come to rescue us with your mighty power!'),
    ('Dec 19 • O Radix Jesse', 'O Root of Jesse’s stem, come to save us without delay!'),
    ('Dec 20 • O Clavis David', 'O Key of David, come and bring forth those who sit in darkness!'),
    ('Dec 21 • O Oriens', 'O Radiant Dawn, come and shine on those who dwell in darkness!'),
    ('Dec 22 • O Rex Gentium', 'O King of all nations, come and save man whom you formed from the dust!'),
    ('Dec 23 • O Emmanuel', 'O Emmanuel, our King and Giver of Law: come to save us, Lord our God!'),
  ];

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      if (mounted) setState(() => _beads = prefs.getInt(_key) ?? 0);
    });
  }

  Future<void> _setBeads(int n) async {
    final val = n.clamp(0, 15);
    setState(() => _beads = val);
    AnalyticsService().trackClick('Pray St Andrew Christmas Novena', category: 'prayer');
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_key, val);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Christmas Novena & O Antiphons', style: GoogleFonts.cinzel(fontSize: 15)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const VoiceModeSelector(),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.4)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('St. Andrew Novena ($_beads / 15)', style: GoogleFonts.cinzel(fontSize: 16, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                const SizedBox(height: 8),
                Text(
                  '"Hail and blessed be the hour and moment in which the Son of God was born of the most pure Virgin Mary, at midnight, in Bethlehem, in the piercing cold..."',
                  style: GoogleFonts.cormorantGaramond(fontSize: 16, fontStyle: FontStyle.italic, color: Colors.white),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    ElevatedButton(
                      onPressed: () => _setBeads(_beads + 1),
                      style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
                      child: Text(_beads >= 15 ? 'Completed 15 ✓' : 'Pray Bead ${_beads + 1}'),
                    ),
                    const SizedBox(width: 8),
                    TextButton(onPressed: () => _setBeads(0), child: const Text('Reset')),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          Text('The 7 O Antiphons (Dec 17–23)', style: GoogleFonts.cinzel(fontSize: 16, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
          const SizedBox(height: 10),
          ..._antiphons.map((a) => Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(color: AppTheme.marianNavySurface, borderRadius: BorderRadius.circular(14)),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(a.$1, style: GoogleFonts.inter(fontSize: 12, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                    const SizedBox(height: 4),
                    Text(a.$2, style: GoogleFonts.cormorantGaramond(fontSize: 15.5, fontStyle: FontStyle.italic, color: Colors.white)),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}
