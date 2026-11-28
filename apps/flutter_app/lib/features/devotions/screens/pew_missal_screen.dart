import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/theme/app_theme.dart';
import '../../../widgets/voice_mode_selector.dart';

class PewMissalScreen extends StatefulWidget {
  const PewMissalScreen({super.key});

  @override
  State<PewMissalScreen> createState() => _PewMissalScreenState();
}

class _PewMissalScreenState extends State<PewMissalScreen> {
  bool _showLatin = true;
  bool _largePrint = false;

  static const _parts = [
    (
      'Greeting',
      'Priest: The Lord be with you.\nPeople: And with your spirit.',
      'Sacerdos: Dominus vobiscum.\nPopulus: Et cum spiritu tuo.',
    ),
    (
      'Kyrie Eleison',
      'Lord, have mercy. Christ, have mercy. Lord, have mercy.',
      'Kyrie, eleison. Christe, eleison. Kyrie, eleison.',
    ),
    (
      'Sanctus',
      'Holy, Holy, Holy Lord God of hosts. Heaven and earth are full of your glory. Hosanna in the highest.',
      'Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua.',
    ),
    (
      'Agnus Dei',
      'Lamb of God, you take away the sins of the world, have mercy on us. Grant us peace.',
      'Agnus Dei, qui tollis peccata mundi, miserere nobis. Dona nobis pacem.',
    ),
    (
      'Before Communion',
      'Lord, I am not worthy that you should enter under my roof, but only say the word and my soul shall be healed.',
      'Domine, non sum dignus ut intres sub tectum meum, sed tantum dic verbo, et sanabitur anima mea.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Pew Missal (Order of Mass)', style: GoogleFonts.cinzel(fontSize: 16)),
        actions: [
          TextButton(
            onPressed: () => setState(() => _showLatin = !_showLatin),
            child: Text(_showLatin ? 'LA+EN' : 'EN', style: const TextStyle(color: AppTheme.goldLight)),
          ),
          TextButton(
            onPressed: () => setState(() => _largePrint = !_largePrint),
            child: Text(_largePrint ? 'Aa+' : 'Aa', style: const TextStyle(color: AppTheme.goldLight)),
          ),
        ],
      ),
      body: Column(
        children: [
          const Padding(
            padding: EdgeInsets.fromLTRB(20, 8, 20, 0),
            child: VoiceModeSelector(),
          ),
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.all(20),
              itemCount: _parts.length,
              separatorBuilder: (_, __) => const SizedBox(height: 14),
        itemBuilder: (_, idx) {
          final item = _parts[idx];
          return Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.25)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.$1,
                  style: GoogleFonts.cinzel(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: AppTheme.goldLight,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  item.$2,
                  style: GoogleFonts.inter(
                    fontSize: _largePrint ? 17 : 13.5,
                    color: AppTheme.textPrimary,
                    height: 1.5,
                  ),
                ),
                if (_showLatin) ...[
                  const SizedBox(height: 8),
                  Text(
                    item.$3,
                    style: GoogleFonts.cormorantGaramond(
                      fontSize: _largePrint ? 18 : 14.5,
                      fontStyle: FontStyle.italic,
                      color: AppTheme.textSecondary,
                      height: 1.4,
                    ),
                  ),
                ],
              ],
            ),
          );
        },
            ),
          ),
        ],
      ),
    );
  }
}
