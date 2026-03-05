import { MapPin, Facebook, Linkedin, Instagram, Mail, Phone, Award, Target, GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../../lib/api';

const Footer = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalPacks: 0,
        activeSubscriptions: 0,
        successRate: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFooterData = async () => {
            try {
                // Fetch real statistics from your API
                const statsRes = await api.get('/stats/public'); // You'll need to create this endpoint
                
                if (statsRes.data) {
                    setStats(statsRes.data);
                }
            } catch (error) {
                console.error('Failed to fetch footer data:', error);
                // Fallback to default values if API fails
                setStats({
                    totalUsers: 0,
                    totalPacks: 0,
                    activeSubscriptions: 0,
                    successRate: 0
                });
            } finally {
                setLoading(false);
            }
        };

        fetchFooterData();
    }, []);
    return (
        <footer className="py-12 bg-riot-obsidian relative overflow-hidden">
            {/* Divider*/}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            {/* Glows */}
            <div className="absolute -top-24 left-1/4 w-[500px] h-[500px] bg-logo-blue/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-full px-8 md:px-16 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Left Column - Company Info */}
                    <div className="lg:col-span-4 flex flex-col items-start text-left">
                        {/* Logo */}
                        <div className="flex items-center gap-2 mb-6 opacity-90 transition-all duration-500">
                            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center font-black text-lg text-riot-obsidian shadow-lg">E</div>
                            <div className="flex flex-col leading-none">
                                <span className="text-xl font-black tracking-tighter text-white">
                                    EDU <span className="text-logo-yellow">PLUS</span>
                                </span>
                                <span className="text-[10px] font-serif italic text-logo-blue tracking-widest pl-1">
                                    Academy
                                </span>
                            </div>
                        </div>

                        {/* Description */}
                        <p className="mb-6 font-medium text-slate-400 tracking-tight max-w-xl leading-relaxed">
                            Propulser la prochaine génération de leaders technologiques grâce à une éducation et un mentorat de classe mondiale.
                        </p>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="text-center">
                                <div className="text-2xl font-black text-white mb-1">
                                    {loading ? '...' : stats.totalUsers || '500+'}
                                </div>
                                <div className="text-[10px] uppercase tracking-wider text-slate-600">Étudiants</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-black text-logo-yellow mb-1">
                                    {loading ? '...' : stats.totalPacks || '50+'}
                                </div>
                                <div className="text-[10px] uppercase tracking-wider text-slate-600">Packs</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-black text-logo-blue mb-1">
                                    {loading ? '...' : `${stats.successRate || 98}%`}
                                </div>
                                <div className="text-[10px] uppercase tracking-wider text-slate-600">Succès</div>
                            </div>
                        </div>

                        {/* Contact */}
                        <div className="flex flex-wrap items-center gap-6 mb-6">
                            <div className="flex items-center gap-2 text-slate-400 text-sm hover:text-white transition-colors">
                                <MapPin className="w-4 h-4 text-logo-yellow" />
                                <span className="font-semibold uppercase tracking-wider text-[13px]">Mahdia, Tunisie</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400 text-sm hover:text-white transition-colors">
                                <Mail className="w-4 h-4 text-logo-blue" />
                                <span className="font-semibold text-[13px]">contact@eduplus.tn</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400 text-sm hover:text-white transition-colors">
                                <Phone className="w-4 h-4 text-logo-yellow" />
                                <span className="font-semibold text-[13px]">+216 23 456 789</span>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="flex items-center gap-4">
                            <a
                                href="https://www.facebook.com/SmartechCentreMahdia"
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Facebook"
                                className="p-2 bg-white/5 hover:bg-logo-blue/20 rounded-lg text-slate-400 hover:text-logo-blue transition-all"
                            >
                                <Facebook className="w-6 h-6" />
                            </a>
                            <a
                                href="https://www.instagram.com/mahdiasmartech/"
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Instagram"
                                className="p-2 bg-white/5 hover:bg-logo-blue/20 rounded-lg text-slate-400 hover:text-logo-blue transition-all"
                            >
                                <Instagram className="w-6 h-6" />
                            </a>
                            <a href="#" className="p-2 bg-white/5 hover:bg-logo-blue/20 rounded-lg text-slate-400 hover:text-logo-blue transition-all">
                                <Linkedin className="w-6 h-6" />
                            </a>
                        </div>
                    </div>

                    {/* Middle Column - About & Values */}
                    <div className="lg:col-span-4 space-y-8">
                        <div>
                            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-3">
                                <Target className="w-5 h-5 text-logo-yellow" />
                                Notre Mission
                            </h3>
                            <p className="text-slate-400 leading-relaxed mb-4">
                                Chez EDUPLUS Academy, nous transformons des passionnés en professionnels. Notre approche pédagogique unique combine théorie avancée et pratique intensive pour garantir votre succès.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-3">
                                <Award className="w-5 h-5 text-logo-blue" />
                                Nos Valeurs
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full mt-2"></div>
                                    <div>
                                        <div className="font-semibold text-white text-sm">Excellence</div>
                                        <div className="text-slate-500 text-xs">Standards pédagogiques les plus élevés</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-logo-blue rounded-full mt-2"></div>
                                    <div>
                                        <div className="font-semibold text-white text-sm">Innovation</div>
                                        <div className="text-slate-500 text-xs">Méthodes d'apprentissage modernes</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full mt-2"></div>
                                    <div>
                                        <div className="font-semibold text-white text-sm">Impact</div>
                                        <div className="text-slate-500 text-xs">Carrières transformées</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        </div>

                    {/* Right Column: Google Maps */}
                    <div className="lg:col-span-4 relative group w-full">
                        <div className="absolute -inset-1 bg-gradient-to-r from-logo-blue/10 to-logo-yellow/10 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000"></div>

                        <div className="relative h-[250px] w-full rounded-2xl overflow-hidden border border-white/10 bg-riot-obsidian">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d811.9611908529121!2d11.051487183524646!3d35.50811657101125!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x13022342873f689f%3A0x736fd4d3be2b997!2sSmartech%20Academy%20Mahdia%20-Bac%20Fran%C3%A7ais%20-Soutien%20scolaire!5e0!3m2!1sfr!2stn!4v1770380752879!5m2!1sfr!2stn"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen={true}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="grayscale-[0.3] contrast-[1.1] hover:grayscale-0 transition-all duration-700"
                            ></iframe>
                        </div>

                        {/* Map Caption */}
                        <div className="mt-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                            <span>Smartech Academy Mahdia</span>
                            <div className="h-px flex-1 mx-4 bg-white/5" />
                            <span className="text-slate-700">Mahdia, TN</span>
                        </div>

                        {/* Additional Info */}
                        <div className="mt-6 p-6 bg-white/[0.02] rounded-2xl border border-white/10 pointer-events-none">
                            <h4 className="text-sm font-black text-white mb-4 flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-logo-yellow" />
                                Rejoignez Notre Système
                            </h4>
                            <p className="text-slate-400 text-sm leading-relaxed mb-4">
                                Accédez à nos packs d'apprentissage par cycles : Primaire, Collège, Secondaire et Langues. 
                                Chaque pack est conçu par des experts pour garantir votre réussite académique.
                            </p>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full"></div>
                                    <span>Soutien Personnalisé</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <div className="w-2 h-2 bg-logo-blue rounded-full"></div>
                                    <span>Suivi de Progrès</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full"></div>
                                    <span>Certification</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <div className="w-2 h-2 bg-logo-blue rounded-full"></div>
                                    <span>Tests de Niveau</span>
                                </div>
                            </div>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.location.href = '/packs';
                                }}
                                className="w-full py-3 bg-gradient-to-r from-logo-blue to-logo-yellow text-black font-black text-sm rounded-xl hover:shadow-lg transition-all transform hover:scale-105 pointer-events-auto relative z-10"
                            >
                                Explorer les Packs
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Bottom */}
                <div className="mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-700">
                        &copy; 2026 EDUPLUS ACADEMY. TOUS DROITS RÉSERVÉS.
                    </div>
                    <div className="flex gap-8">
                        <a href="#" className="text-[10px] uppercase font-bold tracking-[0.1em] text-slate-700 hover:text-white transition-colors">Confidentialité</a>
                        <a href="#" className="text-[10px] uppercase font-bold tracking-[0.1em] text-slate-700 hover:text-white transition-colors">Conditions</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
