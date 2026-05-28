import React, { useState, ChangeEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { UploadCloud, Image as ImageIcon } from 'lucide-react';
import LoaderScriptGenerator from './LoaderScriptGenerator';

// Fix 1: Define Interface for ColorInput
interface ColorInputProps {
    label: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const ColorInput: React.FC<ColorInputProps> = ({ label, value, onChange }) => (
    <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-600">{label}</label>
        <div className="relative h-8 w-14 rounded-lg border border-slate-300 overflow-hidden">
             <input
                type="color"
                value={value}
                onChange={onChange}
                className="absolute -top-2 -left-2 w-20 h-14 cursor-pointer"
            />
        </div>
    </div>
);

const LoaderCustomizer: React.FC = () => {
    // State for customization
    const [logo, setLogo] = useState<string | null>(null);
    const [appName, setAppName] = useState('My Secure App');
    const [version, setVersion] = useState('v1.0');
    const [tagline, setTagline] = useState('Please verify your license to continue.');
    const [buttonText, setButtonText] = useState('Verify License');

    // State for colors
    const [bgColor, setBgColor] = useState('#F1F5F9');
    const [textColor, setTextColor] = useState('#1E293B');
    const [btnBgColor, setBtnBgColor] = useState('#003888');
    const [btnTextColor, setBtnTextColor] = useState('#FFFFFF');
    
    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setLogo(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    // Fix 2: Explicitly type the event handlers in the JSX below
    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            {/* Left: Controls */}
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Customize Your App Loader</CardTitle>
                        <CardDescription>Design the verification screen your users will see. Changes are reflected live in the preview.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-bold text-slate-600 block mb-2">App Logo</label>
                                <label className="cursor-pointer w-full flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 rounded-xl hover:bg-slate-50">
                                    <UploadCloud className="w-8 h-8 text-slate-400 mb-2"/>
                                    <span className="text-sm text-slate-500 font-semibold">
                                        {logo ? 'Change Logo' : 'Upload Logo'}
                                    </span>
                                    <Input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} />
                                </label>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-bold text-slate-600 block mb-2">App Name</label>
                                    <Input value={appName} onChange={(e) => setAppName(e.target.value)} />
                                </div>
                                 <div>
                                    <label className="text-sm font-bold text-slate-600 block mb-2">Version</label>
                                    <Input value={version} onChange={(e) => setVersion(e.target.value)} />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-bold text-slate-600 block mb-2">Tagline</label>
                            <Input value={tagline} onChange={(e) => setTagline(e.target.value)} />
                        </div>
                         <div>
                            <label className="text-sm font-bold text-slate-600 block mb-2">Button Text</label>
                            <Input value={buttonText} onChange={(e) => setButtonText(e.target.value)} />
                        </div>

                        <div className="grid grid-cols-2 gap-x-6 gap-y-3 pt-4">
                            <ColorInput label="Background Color" value={bgColor} onChange={(e: ChangeEvent<HTMLInputElement>) => setBgColor(e.target.value)} />
                            <ColorInput label="Text Color" value={textColor} onChange={(e: ChangeEvent<HTMLInputElement>) => setTextColor(e.target.value)} />
                            <ColorInput label="Button Color" value={btnBgColor} onChange={(e: ChangeEvent<HTMLInputElement>) => setBtnBgColor(e.target.value)} />
                            <ColorInput label="Button Text Color" value={btnTextColor} onChange={(e: ChangeEvent<HTMLInputElement>) => setBtnTextColor(e.target.value)} />
                        </div>
                    </CardContent>
                </Card>

                <LoaderScriptGenerator licenseKey={"YOUR_LICENSE_KEY"} />
            </div>

            {/* Right: Live Preview */}
            <div className="sticky top-6">
                 <p className="text-sm font-bold text-slate-500 mb-2 text-center">Live Preview</p>
                <div 
                    className="w-full h-[500px] rounded-lg shadow-lg flex items-center justify-center p-4 transition-colors" 
                    style={{ backgroundColor: bgColor }}
                >
                    <div className="bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-2xl w-full max-w-sm flex flex-col items-center text-center">
                        {logo ? (
                            <img src={logo} alt="App Logo" className="w-16 h-16 rounded-2xl mb-4 object-cover" />
                        ) : (
                            <div className="w-16 h-16 rounded-2xl mb-4 bg-slate-200 flex items-center justify-center">
                                <ImageIcon className="w-8 h-8 text-slate-400" />
                            </div>
                        )}
                        <h2 className="text-2xl font-bold" style={{ color: textColor }}>{appName}</h2>
                        <p className="text-sm font-bold mb-4" style={{ color: textColor, opacity: 0.8 }}>{version}</p>
                        <p className="text-sm mb-6" style={{ color: textColor, opacity: 0.9 }}>{tagline}</p>

                        <div className="w-full space-y-4">
                            <input
                                type="text"
                                placeholder="Enter License Key"
                                readOnly
                                className="h-11 w-full text-center rounded-xl border-2 border-slate-300 bg-white/80 px-4 py-2 text-sm"
                            />
                            <button
                                className="h-11 w-full rounded-xl text-sm font-bold transition-all"
                                style={{ backgroundColor: btnBgColor, color: btnTextColor }}
                            >
                                {buttonText}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoaderCustomizer;