import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/theme/app_theme.dart';

class PatronSaintQuizScreen extends StatefulWidget {
  const PatronSaintQuizScreen({super.key});

  @override
  State<PatronSaintQuizScreen> createState() => _PatronSaintQuizScreenState();
}

class _PatronSaintQuizScreenState extends State<PatronSaintQuizScreen> {
  int _step = 0;
  String _picked = 'St. Joseph — Patron of Families';

  static const _options = [
    ('Peace & Healing in Urgent Trials', 'St. Jude Thaddeus — Patron of Urgent Cases'),
    ('Wisdom & Finding What Is Lost', 'St. Anthony of Padua — Doctor of the Church'),
    ('Childlike Trust & Everyday Love', 'St. Thérèse of Lisieux — The Little Flower'),
    ('Protection & Strength for Family', 'St. Joseph — Patron of Families'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Patron Saint Finder', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: _step == 0
            ? Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'What grace are you seeking most right now?',
                    style: GoogleFonts.cinzel(fontSize: 20, color: AppTheme.goldLight),
                  ),
                  const SizedBox(height: 16),
                  ..._options.map((opt) => Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: OutlinedButton(
                          style: OutlinedButton.styleFrom(
                            padding: const EdgeInsets.all(16),
                            side: BorderSide(color: AppTheme.sacredGold.withValues(alpha: 0.35)),
                            alignment: Alignment.centerLeft,
                          ),
                          onPressed: () => setState(() {
                            _picked = opt.$2;
                            _step = 1;
                          }),
                          child: Text(opt.$1, style: GoogleFonts.inter(color: Colors.white)),
                        ),
                      )),
                ],
              )
            : Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: AppTheme.marianNavySurface,
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.45)),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text('YOUR PATRON SAINT MATCH', style: GoogleFonts.inter(fontSize: 10, fontWeight: FontWeight.w800, color: AppTheme.goldLight)),
                    const SizedBox(height: 10),
                    Text(_picked, textAlign: TextAlign.center, style: GoogleFonts.cinzel(fontSize: 20, color: Colors.white)),
                    const SizedBox(height: 18),
                    ElevatedButton(
                      onPressed: () {
                        Share.share('🌟 My Patron Saint Match on MyPrayerTower: $_picked\nFind yours: https://www.myprayertower.com/patron-saint-quiz');
                      },
                      style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
                      child: const Text('Share My Patron Saint'),
                    ),
                    TextButton(
                      onPressed: () => setState(() => _step = 0),
                      child: const Text('Retake Quiz', style: TextStyle(color: AppTheme.goldLight)),
                    ),
                  ],
                ),
              ),
      ),
    );
  }
}
