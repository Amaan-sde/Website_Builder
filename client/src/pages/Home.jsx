import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import HomeNavbar from '../components/home/HomeNavbar';
import HeroCinematicSection from '../components/home/HeroCinematicSection';
import SceneIdeaToWebsite from '../components/home/SceneIdeaToWebsite';
import SceneVisualEditor from '../components/home/SceneVisualEditor';
import SceneTemplateGallery from '../components/home/SceneTemplateGallery';
import SceneDeployment from '../components/home/SceneDeployment';
import FeatureMatrix from '../components/home/FeatureMatrix';
import PricingSection from '../components/home/PricingSection';
import FaqSection from '../components/home/FaqSection';
import FinalCtaSection from '../components/home/FinalCtaSection';
import LoginModal from '../components/LoginModal';

/**
 * Home Page: Futuristic, Immersive, Cinematic 3D Interactive Web Experience
 * Designed to Awwwards / Next-Gen Creative Studio standards.
 */
export default function Home() {
    const [openLogin, setOpenLogin] = useState(false);

    return (
        <div className="relative min-h-screen bg-[#05050c] text-[#e2e8f0] selection:bg-indigo-500/30 selection:text-white overflow-x-hidden">
            {/* Global floating glass navigation */}
            <HomeNavbar onOpenLogin={() => setOpenLogin(true)} />

            {/* Main Cinematic Scroll Story */}
            <main>
                {/* 1. Full-Screen 3D Interactive Human x AI Creation Studio Hero */}
                <HeroCinematicSection onOpenLogin={() => setOpenLogin(true)} />

                {/* 2. Scene A: Natural Language Prompt to Complete Website */}
                <SceneIdeaToWebsite />

                {/* 3. Scene B: The Visual Editor (The Core Differentiator) */}
                <SceneVisualEditor />

                {/* 4. Scene C: 3D Perspective Curated Template Showcase */}
                <SceneTemplateGallery />

                {/* 5. Scene D: Cinematic Instant Cloud Deployment */}
                <SceneDeployment />

                {/* 6. Technical Capabilities Bento Grid & Performance Telemetry */}
                <FeatureMatrix />

                {/* 7. Transparent Developer & Team Pricing */}
                <PricingSection onOpenLogin={() => setOpenLogin(true)} />

                {/* 8. Interactive FAQs */}
                <FaqSection />

                {/* 9. Final High-Impact Closing CTA & Footer */}
                <FinalCtaSection onOpenLogin={() => setOpenLogin(true)} />
            </main>

            {/* Auth Login Modal */}
            <AnimatePresence>
                {openLogin && <LoginModal onClose={() => setOpenLogin(false)} />}
            </AnimatePresence>
        </div>
    );
}
