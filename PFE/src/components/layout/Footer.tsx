import { MapPin, Facebook, Linkedin, Instagram, Mail, Phone, Award, Target, GraduationCap, Users, Layers } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../../lib/api';

import StatCounter from '../shared/StatCounter';

const Footer = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalPacks: 0,
        activeSubscriptions: 0,
        successRate: 0,
        totalLevels: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFooterData = async () => {
            try {
                const statsRes = await api.get('/stats/public');
                if (statsRes.data) {
                    setStats(statsRes.data);
                }
            } catch (error) {
                console.error('Failed to fetch footer data:', error);
                setStats({
                    totalUsers: 0,
                    totalPacks: 0,
                    activeSubscriptions: 0,
                    successRate: 0,
                    totalLevels: 0
                });
            } finally {
                setLoading(false);
            }
        };
        fetchFooterData();
    }, []);

    return (
        <footer className="py-12 bg-riot-obsidian relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-divider to-transparent" />
            <div className="absolute -top-24 left-1/4 w-[500px] h-[500px] bg-logo-blue/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-full px-8 md:px-16 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Left Column - Company Info */}
                    <div className="lg:col-span-4 flex flex-col items-start text-left">
                        <div className="flex items-center gap-2 mb-6 opacity-90 transition-all duration-500">
                            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center font-black text-lg text-black shadow-lg">E</div>
                            <div className="flex flex-col leading-none">
                                <span className="text-xl font-black tracking-tighter text-heading">
                                    EDU <span className="text-logo-yellow">PLUS</span>
                                </span>
                                <span className="text-[10px] font-serif italic text-logo-blue tracking-widest pl-1">
                                    Academy
                                </span>
                            </div>
                        </div>

                        <p className="mb-6 font-medium text-body tracking-tight max-w-xl leading-relaxed">
                            Propulser la prochaine génération de leaders grâce à une éducation et un mentorat de classe mondiale.
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            {[
                                { value: stats.totalUsers || 100, suffix: '+', label: 'Étudiants Formés', icon: Users, color: 'text-heading' },
                                { value: stats.totalPacks || 50, suffix: '+', label: 'Packs', icon: Layers, color: 'text-logo-yellow' },
                                { value: stats.successRate || 98, suffix: '%', label: 'Taux de Réussite', icon: Award, color: 'text-logo-blue' },
                                { value: stats.totalLevels || 4, suffix: '+', label: 'Cycles', icon: GraduationCap, color: 'text-heading' }
                            ].map((stat, idx) => (
                                <div key={idx} className="text-center p-3 sm:p-4 rounded-xl bg-card/5 border border-divider-soft hover:bg-card/20 transition-all hover:border-divider">
                                    <stat.icon className={`w-5 h-5 mx-auto mb-2 opacity-80 ${stat.color}`} />
                                    <div className={`text-xl sm:text-2xl font-black mb-1 ${stat.color}`}>
                                        {loading ? '...' : (
                                            <StatCounter value={stat.value} suffix={stat.suffix} />
                                        )}
                                    </div>
                                    <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-subtle px-1">{stat.label}</div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-6 mb-6">
                            <div className="flex items-center gap-2 text-body text-sm hover:text-heading transition-colors">
                                <MapPin className="w-4 h-4 text-logo-yellow" />
                                <span className="font-semibold uppercase tracking-wider text-[13px]">Mahdia, Tunisie</span>
                            </div>
                            <div className="flex items-center gap-2 text-body text-sm hover:text-heading transition-colors">
                                <Mail className="w-4 h-4 text-logo-blue" />
                                <span className="font-semibold text-[13px]">smart.tech.mahdia@gmail.com</span>
                            </div>
                            <div className="flex items-center gap-2 text-body text-sm hover:text-heading transition-colors">
                                <Phone className="w-4 h-4 text-logo-yellow" />
                                <span className="font-semibold text-[13px]">+216 40 507 793</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <a
                                href="https://www.facebook.com/SmartechCentreMahdia"
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Facebook"
                                className="p-2 bg-elevated hover:bg-logo-blue/20 rounded-lg text-body hover:text-logo-blue transition-all"
                            >
                                <Facebook className="w-6 h-6" />
                            </a>
                            <a
                                href="https://www.instagram.com/mahdiasmartech/"
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Instagram"
                                className="p-2 bg-elevated hover:bg-logo-blue/20 rounded-lg text-body hover:text-logo-blue transition-all"
                            >
                                <Instagram className="w-6 h-6" />
                            </a>
                            <a href="#" className="p-2 bg-elevated hover:bg-logo-blue/20 rounded-lg text-body hover:text-logo-blue transition-all">
                                <Linkedin className="w-6 h-6" />
                            </a>
                        </div>
                    </div>

                    {/* Middle Column - About & Values */}
                    <div className="lg:col-span-4 space-y-8">
                        <div>
                            <h3 className="text-lg font-black text-heading mb-4 flex items-center gap-3">
                                <Target className="w-5 h-5 text-logo-yellow" />
                                Notre Mission
                            </h3>
                            <p className="text-body leading-relaxed mb-4">
                                Chez EDUPLUS Academy, nous transformons des passionnés en professionnels. Notre approche pédagogique unique combine théorie avancée et pratique intensive pour garantir votre succès.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-lg font-black text-heading mb-4 flex items-center gap-3">
                                <Award className="w-5 h-5 text-logo-blue" />
                                Nos Valeurs
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full mt-2"></div>
                                    <div>
                                        <div className="font-semibold text-heading text-sm">Excellence</div>
                                        <div className="text-subtle text-xs">Standards pédagogiques les plus élevés</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-logo-blue rounded-full mt-2"></div>
                                    <div>
                                        <div className="font-semibold text-heading text-sm">Innovation</div>
                                        <div className="text-subtle text-xs">Méthodes d'apprentissage modernes</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full mt-2"></div>
                                    <div>
                                        <div className="font-semibold text-heading text-sm">Impact</div>
                                        <div className="text-subtle text-xs">Carrières transformées</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Google Maps */}
                    <div className="lg:col-span-4 relative group w-full">
                        <div className="absolute -inset-1 bg-gradient-to-r from-logo-blue/10 to-logo-yellow/10 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000"></div>

                        <div className="relative h-[250px] w-full rounded-2xl overflow-hidden border border-divider bg-riot-obsidian">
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

                        <div className="mt-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-subtle">
                            <span>Smartech Academy Mahdia</span>
                            <div className="h-px flex-1 mx-4 bg-divider-soft" />
                            <span className="text-subtle">Mahdia, TN</span>
                        </div>

                        <div className="mt-6 p-6 bg-card rounded-2xl border border-divider pointer-events-none">
                            <h4 className="text-sm font-black text-heading mb-4 flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-logo-yellow" />
                                Rejoignez Notre Système
                            </h4>
                            <p className="text-body text-sm leading-relaxed mb-4">
                                Accédez à nos packs d'apprentissage par cycles : Primaire, Collège, Secondaire et Langues.
                                Chaque pack est conçu par des experts pour garantir votre réussite académique.
                            </p>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                <div className="flex items-center gap-2 text-xs text-body">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full"></div>
                                    <span>Soutien Personnalisé</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-body">
                                    <div className="w-2 h-2 bg-logo-blue rounded-full"></div>
                                    <span>Suivi de Progrès</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-body">
                                    <div className="w-2 h-2 bg-logo-yellow rounded-full"></div>
                                    <span>Certification</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-body">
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
                <div className="mt-12 pt-6 border-t border-divider-soft flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-subtle">
                        &copy; 2026 EDUPLUS ACADEMY. TOUS DROITS RÉSERVÉS.
                    </div>
                    <div className="flex gap-8">
                        <a href="/packs" className="text-[10px] uppercase font-bold tracking-[0.1em] text-subtle hover:text-heading transition-colors">Nos Packs</a>
                        <a href="/about" className="text-[10px] uppercase font-bold tracking-[0.1em] text-subtle hover:text-heading transition-colors">À Propos</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
