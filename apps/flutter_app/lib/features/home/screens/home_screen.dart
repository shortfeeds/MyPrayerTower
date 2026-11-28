import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../../core/animations/premium_animations.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/services/review_prompt_service.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/premium_glass_card.dart';
import '../../../core/widgets/premium_scaffold.dart';

import '../widgets/sanctuary_hero_card.dart';
import '../widgets/global_sanctuary_ticker.dart';
import '../../../widgets/global_feast_banner.dart';
import '../widgets/morning_sanctuary_card.dart';
import '../widgets/sponsored_events_card.dart';
import '../widgets/daily_reading_card.dart';
import '../widgets/saint_of_day_card.dart';
import '../widgets/quick_access_bar.dart';
import '../widgets/trending_prayers.dart';
import '../widgets/home_features_grid.dart';
import '../widgets/prayer_wall_preview.dart';
import '../widgets/todays_grace_challenge.dart';
import '../widgets/premium_home_header.dart';
import '../../library/widgets/ask_catechism_sheet.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      final prefs = await SharedPreferences.getInstance();
      final onboarded = prefs.getBool(AppConstants.onboardingKey) ?? false;
      if (!onboarded && mounted) {
        context.push('/onboarding');
      } else if (mounted) {
        ReviewPromptService.recordAppOpen(context);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return PremiumScaffold(
      body: RefreshIndicator(
        color: AppTheme.gold500,
        backgroundColor: AppTheme.sacredNavy900,
        onRefresh: () async {
          HapticFeedback.lightImpact();
          await Future.delayed(const Duration(milliseconds: 600));
        },
        child: CustomScrollView(
          physics: const BouncingScrollPhysics(),
          slivers: [
            // 1. Immersive Header (Pinned)
            const PremiumHomeHeader(),

            // 2. Option 2 Marian Midnight Hero + 6-Intention Selector
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, 18, 20, 0),
                child: SanctuaryHeroCard(),
              ),
            ),

            // 2b. Live Global Sanctuary Ticker & Feast Banner
            const SliverToBoxAdapter(child: GlobalFeastBanner()),
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, 14, 20, 0),
                child: GlobalSanctuaryTicker(),
              ),
            ),

            // 2c. 60-Second Morning Sanctuary Routine
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, 14, 20, 0),
                child: MorningSanctuaryCard(),
              ),
            ),

            // 2d. Interactive Sanctuary Tools (Lectio, Missal, Rosary Room, Ask CCC)
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    ActionChip(
                      avatar: const Icon(LucideIcons.bookOpen, size: 14, color: AppTheme.goldLight),
                      label: const Text('Lectio & Night Prayer'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/lectio-night'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.church, size: 14, color: AppTheme.goldLight),
                      label: const Text('Pew Missal (EN/LA)'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/pew-missal'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.users, size: 14, color: AppTheme.goldLight),
                      label: const Text('Family Rosary Room'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/rosary-room'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.search, size: 14, color: AppTheme.goldLight),
                      label: const Text('Ask Catechism'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => AskCatechismSheet.show(context),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.flame, size: 14, color: AppTheme.goldLight),
                      label: const Text('Holy Hour Adoration'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/adoration'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.sparkles, size: 14, color: AppTheme.goldLight),
                      label: const Text('Patron Saint Quiz'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/patron-saint-quiz'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.heartHandshake, size: 14, color: AppTheme.goldLight),
                      label: const Text('Charity & Guardians'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/charity'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.coins, size: 14, color: AppTheme.goldLight),
                      label: const Text('Almsgiving Jar'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/almsgiving'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.calendar, size: 14, color: AppTheme.goldLight),
                      label: const Text('Feast Reminders'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/feast-reminders'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.flame, size: 14, color: AppTheme.goldLight),
                      label: const Text('Remembrance Vault'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/remembrance-vault'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.bookOpen, size: 14, color: AppTheme.goldLight),
                      label: const Text('Catholic Classics'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/classics'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.users, size: 14, color: AppTheme.goldLight),
                      label: const Text('Prayer Circle'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/prayer-circle'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.sparkles, size: 14, color: AppTheme.goldLight),
                      label: const Text('Sacrament Prep'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/sacrament-companion'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.award, size: 14, color: AppTheme.goldLight),
                      label: const Text('Grace Milestones'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/milestones'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.church, size: 14, color: AppTheme.goldLight),
                      label: const Text('School Mode'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/classroom-offering'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.heart, size: 14, color: AppTheme.goldLight),
                      label: const Text('Priest Blessings'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/priest-blessings'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.flame, size: 14, color: AppTheme.goldLight),
                      label: const Text('Advent Wreath'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/advent-wreath'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.sparkles, size: 14, color: AppTheme.goldLight),
                      label: const Text('Christmas Novena'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/christmas-novena'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.church, size: 14, color: AppTheme.goldLight),
                      label: const Text('Crèche & Epiphany'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/christmas-blessings'),
                    ),
                    ActionChip(
                      avatar: const Icon(LucideIcons.music, size: 14, color: AppTheme.goldLight),
                      label: const Text('Christmas Carols'),
                      backgroundColor: AppTheme.marianNavySurface,
                      labelStyle: GoogleFonts.inter(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w600),
                      onPressed: () => context.push('/christmas-carols'),
                    ),
                  ],
                ),
              ),
            ),

            // 3. Tonight's Sponsored Rosary & Event Patronage
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, 18, 20, 0),
                child: SponsoredEventsCard(),
              ),
            ),

            // 4. Quick Access Bar
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 24, 0, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      "Sacred Pathways",
                      style: GoogleFonts.merriweather(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 16),
                    const QuickAccessBar(),
                  ],
                ),
              ),
            ),

            // 4. Daily Spiritual Challenge ("Today's Grace")
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, 24, 20, 0),
                child: TodaysGraceChallenge(),
              ),
            ),

            // 5. Today's Highlights Section (Reading & Saint)
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 28, 20, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          "Grace for Today",
                          style: GoogleFonts.merriweather(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        TextButton(
                          onPressed: () => context.push('/readings'),
                          child: Text(
                            'View All',
                            style: GoogleFonts.inter(
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                              color: AppTheme.gold500,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      height: 260,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        clipBehavior: Clip.none,
                        children: [
                          SizedBox(
                            width: MediaQuery.of(context).size.width * 0.85,
                            child: const DailyReadingCard(),
                          ),
                          const SizedBox(width: 16),
                          SizedBox(
                            width: MediaQuery.of(context).size.width * 0.85,
                            child: const SaintOfDayCard(),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // 6. Trending Prayers
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(20, 28, 0, 0),
                child: FadeInSlideUp(
                  delay: Duration(milliseconds: 200),
                  child: TrendingPrayersWidget(),
                ),
              ),
            ),

            // 7. Mass Offering CTA Banner
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: FadeInSlideUp(
                  delay: const Duration(milliseconds: 300),
                  child: _buildMassOfferingBanner(context),
                ),
              ),
            ),

            // 8. Prayer Wall Preview
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(6),
                              decoration: BoxDecoration(
                                color: Colors.pink.withValues(alpha: 0.15),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: const Icon(
                                LucideIcons.heart,
                                size: 16,
                                color: Colors.pink,
                              ),
                            ),
                            const SizedBox(width: 10),
                            Text(
                              'Community Prayer',
                              style: GoogleFonts.merriweather(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                        TextButton(
                          onPressed: () => context.push('/prayer-wall'),
                          child: Text(
                            'View All',
                            style: GoogleFonts.inter(
                              color: AppTheme.gold500,
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    const PrayerWallPreview(),
                  ],
                ),
              ),
            ),

            // 9. Explore Grid (All Features)
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.symmetric(horizontal: 20, vertical: 24),
                child: HomeFeaturesGrid(),
              ),
            ),

            const SliverToBoxAdapter(
              child: SizedBox(height: 150),
            ), // Bottom padding for nav bar
          ],
        ),
      ),
    );
  }

  Widget _buildMassOfferingBanner(BuildContext context) {
    return PremiumGlassCard(
      padding: const EdgeInsets.all(0),
      onTap: () => context.push('/mass-offering'),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(24),
          gradient: LinearGradient(
            colors: [
              AppTheme.gold500.withValues(alpha: 0.2),
              AppTheme.gold600.withValues(alpha: 0.1),
            ],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          border: Border.all(
            color: AppTheme.gold500.withValues(alpha: 0.3),
            width: 1,
          ),
        ),
        padding: const EdgeInsets.all(20),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: AppTheme.gold500.withValues(alpha: 0.2),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: AppTheme.gold500.withValues(alpha: 0.4),
                ),
              ),
              child: const Icon(
                LucideIcons.scroll,
                color: AppTheme.gold400,
                size: 26,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Offer a Mass',
                    style: GoogleFonts.merriweather(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Pray for your loved ones',
                    style: GoogleFonts.inter(
                      fontSize: 14,
                      color: Colors.white.withValues(alpha: 0.85),
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Icon(
                LucideIcons.arrowRight,
                color: Colors.white,
                size: 20,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
