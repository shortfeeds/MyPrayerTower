import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_theme.dart';

class CharityMissionsScreen extends StatelessWidget {
  const CharityMissionsScreen({super.key});

  static const _missions = [
    (
      'Meals for Parish Families & Orphanages',
      'Provide warm meals and groceries for struggling families in mission parishes.',
      'Give \$10 / \$25 / \$50',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Support Rural Priests & Seminarians',
      'Assist pastoral travel, vestments, and formation for priests in remote areas.',
      'Give \$15 / \$35 / \$75',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Free Rosaries & Bibles for Hospitals & Prisons',
      'Place blessed Rosaries and Bibles into the hands of the sick and incarcerated.',
      'Give \$15 / \$30 / \$60',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Christmas Works of Mercy Drive',
      'Provide a Christmas Eve family meal (\$15), child’s gift & Bible (\$25), or winter coat & blanket (\$30).',
      'Give Christmas Gift (\$15–\$30)',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Monthly Sanctuary Guardian',
      'Help keep all prayers, candles, and 14 global languages free for everyone.',
      '\$5 / \$10 / \$25 monthly',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Chapel Sanctuary Lamp & Altar Flowers',
      'Sponsor the physical Sanctuary Lamp (\$25/wk, \$75/mo) or Altar Flowers (\$40) at a mission chapel.',
      'Sponsor Chapel (\$25–\$75)',
      'https://www.myprayertower.com/charity',
    ),
    (
      'All Souls Permanent Memorial Plaque',
      'Place a gold-bordered digital plaque on the Memorial Wall with annual All Souls Mass inclusion.',
      'Dedicate Plaque (\$25 / \$50 / \$100)',
      'https://www.myprayertower.com/remembrance-vault',
    ),
    (
      'Printable Gold-Foil Keepsake Certificate',
      'Unlock a frame-ready parchment PDF for Mass Intentions, Weddings, Baptisms, or First Communion.',
      'Get Keepsake PDF (\$7)',
      'https://www.myprayertower.com/blessings/studio',
    ),
    (
      'Sponsor a Day of Sanctuary Prayer',
      'Dedicate an entire day of global prayers on the live sanctuary ticker for a feast or loved one.',
      'Sponsor Full Day (\$150)',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Sacred Audio Devotion Patronage',
      'Underwrite a new Latin or English Litany, Chaplet, or Novena recording with dedication credit.',
      'Sponsor Audio (\$50 / \$150)',
      'https://www.myprayertower.com/charity',
    ),
    (
      'Parish Pass & Featured Retreats',
      'Parish & School Sanctuary Pass (\$149/yr) or Featured Retreat/Shrine Spotlight (\$79/mo or \$299/yr).',
      'Partner With Us',
      'https://www.myprayertower.com/for-churches/featured',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Charity & Guardians', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          ..._missions.map((m) => Container(
                margin: const EdgeInsets.only(bottom: 14),
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: AppTheme.marianNavySurface,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.3)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(m.$1, style: GoogleFonts.cinzel(fontSize: 15, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                    const SizedBox(height: 6),
                    Text(m.$2, style: GoogleFonts.inter(fontSize: 12.5, color: AppTheme.textSecondary)),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      onPressed: () => launchUrl(
                        Uri.parse(m.$4),
                        mode: LaunchMode.externalApplication,
                      ),
                      icon: const Icon(LucideIcons.heart, size: 15),
                      label: Text(m.$3),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.sacredGold,
                        foregroundColor: const Color(0xFF090E18),
                      ),
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}
