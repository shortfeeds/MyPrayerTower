import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_theme.dart';

class SacramentCompanionScreen extends StatefulWidget {
  const SacramentCompanionScreen({super.key});

  @override
  State<SacramentCompanionScreen> createState() => _SacramentCompanionScreenState();
}

class _SacramentCompanionScreenState extends State<SacramentCompanionScreen> {
  String _track = 'baptism';
  final Map<String, bool> _checked = {};

  static const _tracks = {
    'baptism': (
      'Infant & Child Baptism',
      'Lord Jesus, welcome this child into Your Church, clothe them in white grace, and bless their parents and godparents.',
      [
        'Choose practicing Catholic godparents',
        'Contact parish for Baptismal prep dates',
        'Select a Christian / Patron Saint name',
        'Prepare white Baptismal garment & candle',
      ],
    ),
    'marriage': (
      'Catholic Matrimony',
      'Father, unite this couple in selfless love after the image of Christ and His Church.',
      [
        'Meet parish priest 6–12 months ahead',
        'Complete Pre-Cana marriage prep',
        'Gather Baptismal & Confirmation certificates',
        'Go to Confession before the wedding Mass',
      ],
    ),
    'rcia': (
      'OCIA / RCIA Journey',
      'Come, Holy Spirit, illuminate this candidate as they journey toward the Easter Sacraments.',
      [
        'Enroll in parish OCIA / RCIA sessions',
        'Choose a Catholic sponsor & Patron Saint',
        'Pray the Daily Rosary & attend Sunday Mass',
        'Prepare for First Confession before Easter Vigil',
      ],
    ),
  };

  @override
  Widget build(BuildContext context) {
    final data = _tracks[_track]!;
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Sacrament Companion', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Wrap(
            spacing: 8,
            children: _tracks.keys.map((k) {
              final sel = _track == k;
              return ChoiceChip(
                selected: sel,
                selectedColor: AppTheme.sacredGold,
                backgroundColor: AppTheme.marianNavySurface,
                label: Text(k.toUpperCase(), style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w700, color: sel ? const Color(0xFF090E18) : Colors.white)),
                onSelected: (_) => setState(() => _track = k),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),
          Text(data.$1, style: GoogleFonts.cinzel(fontSize: 18, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: AppTheme.marianNavySurface, borderRadius: BorderRadius.circular(14)),
            child: Text('"${data.$2}"', style: GoogleFonts.cormorantGaramond(fontSize: 16, fontStyle: FontStyle.italic, color: Colors.white)),
          ),
          const SizedBox(height: 12),
          ...List.generate(data.$3.length, (i) {
            final key = '${_track}_$i';
            return CheckboxListTile(
              value: _checked[key] ?? false,
              activeColor: AppTheme.sacredGold,
              title: Text(data.$3[i], style: GoogleFonts.inter(fontSize: 13, color: Colors.white)),
              onChanged: (v) => setState(() => _checked[key] = v ?? false),
            );
          }),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: () => launchUrl(Uri.parse('https://www.myprayertower.com/blessings/studio'), mode: LaunchMode.externalApplication),
            style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
            child: const Text('Create Blessing Card / Keepsake'),
          ),
        ],
      ),
    );
  }
}
