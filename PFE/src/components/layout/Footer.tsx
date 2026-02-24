import { MapPin, Facebook, Linkedin, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="py-12 bg-riot-obsidian relative overflow-hidden">
            {/* Divider*/}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            {/* Glows */}
            <div className="absolute -top-24 left-1/4 w-[500px] h-[500px] bg-logo-blue/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-full px-8 md:px-16 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* Left Column*/}
                    <div className="lg:col-span-5 flex flex-col items-start text-left">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-2 mb-6 opacity-90 hover:opacity-100 transition-all duration-500">
                            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center font-black text-lg text-riot-obsidian shadow-lg">E</div>
                            <div className="flex flex-col leading-none">
                                <span className="text-xl font-black tracking-tighter text-white">
                                    EDU <span className="text-logo-yellow">PLUS</span>
                                </span>
                                <span className="text-[10px] font-serif italic text-logo-blue tracking-widest pl-1">
                                    Academy
                                </span>
                            </div>
                        </Link>

                        {/* Description */}
                        <p className="mb-6 font-medium text-slate-400 tracking-tight max-w-xl leading-relaxed">
                            Propulser la prochaine génération de leaders technologiques grâce à une éducation et un mentorat de classe mondiale.
                        </p>

                        {/* Contact */}
                        <div className="flex flex-wrap items-center gap-8">
                            <div className="flex items-center gap-2 text-slate-400 text-sm hover:text-white transition-colors">
                                <MapPin className="w-4 h-4 text-logo-yellow" />
                                <span className="font-semibold uppercase tracking-wider text-[13px]">Mahdia, Tunisie</span>
                            </div>

                            {/* Future Social Links */}
                            <div className="flex items-center gap-4">
                                <a
                                    href="https://www.facebook.com/SmartechCentreMahdia"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="https://www.facebook.com/SmartechCentreMahdia"
                                    className="p-2 bg-white/5 hover:bg-logo-blue/20 rounded-lg text-slate-400 hover:text-logo-blue transition-all"
                                >
                                    <Facebook className="w-7 h-7" />
                                </a>
                                <a
                                    href="https://www.instagram.com/mahdiasmartech/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="https://www.instagram.com/mahdiasmartech/"
                                    className="p-2 bg-white/5 hover:bg-logo-blue/20 rounded-lg text-slate-400 hover:text-logo-blue transition-all"
                                >
                                    <Instagram className="w-7 h-7" />
                                </a>

                                <a href="#" className="p-2 bg-white/5 hover:bg-logo-blue/20 rounded-lg text-slate-400 hover:text-logo-blue transition-all">
                                    <Linkedin className="w-7 h-7" />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Gap  */}
                    <div className="hidden lg:block lg:col-span-1" />

                    {/* Right Column: Google Maps */}
                    <div className="lg:col-span-6 relative group w-full">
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
