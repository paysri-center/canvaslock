
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { WhatsappSettings, WhatsappTemplatesConfig, WhatsappTemplate } from '../../types';
import { Save, Send, Info } from 'lucide-react';
import { cn } from '../../lib/utils';

// --- Default Configurations ---
const defaultWhatsappSettings: WhatsappSettings = {
  api_url: 'https://app.instansender.com/api/send-message',
  api_key: '',
};

const defaultWhatsappTemplates: WhatsappTemplatesConfig = {
  welcome_message: {
    message: 'Halo {{name}}, selamat datang di CanvasLock! Kami senang Anda bergabung.',
    enabled: true,
  },
  purchase_success: {
    message: 'Terima kasih, {{name}}! Pembelian paket {{package_name}} Anda telah berhasil. Kuota lisensi Anda sudah diperbarui.',
    enabled: true,
  }
};

const SuperAdminWhatsappPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'templates'>('settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  
  const [settings, setSettings] = useState<WhatsappSettings>(defaultWhatsappSettings);
  const [templates, setTemplates] = useState<WhatsappTemplatesConfig>(defaultWhatsappTemplates);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('welcome_message');
  const [testNumber, setTestNumber] = useState('');

  const { toast } = useToast();

  useEffect(() => {
    const fetchConfig = async () => {
        setLoading(true);
        try {
            const [savedSettings, savedTemplates] = await Promise.all([
                apiService.getSystemConfig('whatsapp_settings'),
                apiService.getSystemConfig('whatsapp_templates')
            ]);
            
            if (savedSettings) setSettings(savedSettings);
            if (savedTemplates) setTemplates(savedTemplates);
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to load configuration.', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };
    fetchConfig();
  }, [toast]);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
        await apiService.saveSystemConfig('whatsapp_settings', settings);
        toast({ title: 'API Settings Saved', description: 'WhatsApp gateway configuration updated.' });
    } catch (error) {
        toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
    } finally {
        setSaving(false);
    }
  };

  const handleSaveTemplates = async () => {
    setSaving(true);
    try {
        await apiService.saveSystemConfig('whatsapp_templates', templates);
        toast({ title: 'Templates Saved', description: 'WhatsApp notification templates updated.' });
    } catch (error) {
        toast({ title: 'Error', description: 'Failed to save templates.', variant: 'destructive' });
    } finally {
        setSaving(false);
    }
  };

  const handleTestMessage = async () => {
      if (!testNumber) {
          toast({ title: 'Validation Error', description: 'Please enter a test phone number.', variant: 'destructive'});
          return;
      }
      setTesting(true);
      try {
          await apiService.testWhatsappMessage(testNumber);
          toast({ title: 'Test Message Sent (Simulated)', description: `An API request was simulated to ${testNumber}.` });
      } catch (error) {
          toast({ title: 'Error', description: error instanceof Error ? error.message : 'Could not send test.', variant: 'destructive'});
      } finally {
          setTesting(false);
      }
  };

  const handleTemplateChange = (key: string, field: 'message' | 'enabled', value: string | boolean) => {
      setTemplates(prev => ({
          ...prev,
          [key]: {
              ...prev[key],
              [field]: value
          }
      }));
  };
  
  if (loading) {
      return <div className="flex justify-center items-center h-96"><LoadingSpinner className="h-8 w-8 text-slate-500" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">WhatsApp Notifications</h1>
        <p className="text-slate-500 font-medium">Integrate with your WhatsApp gateway to send real-time notifications.</p>
      </div>

      <div className="flex space-x-2 border-b border-slate-200">
        <button
            onClick={() => setActiveTab('settings')}
            className={cn("px-4 py-2 text-sm font-medium border-b-2 transition-colors", activeTab === 'settings' ? "border-[#003888] text-[#003888]" : "border-transparent text-slate-500 hover:text-slate-700")}
        >
            API Settings
        </button>
        <button
            onClick={() => setActiveTab('templates')}
             className={cn("px-4 py-2 text-sm font-medium border-b-2 transition-colors", activeTab === 'templates' ? "border-[#003888] text-[#003888]" : "border-transparent text-slate-500 hover:text-slate-700")}
        >
            Message Templates
        </button>
      </div>

      {activeTab === 'settings' ? (
        <Card>
            <CardHeader>
                <CardTitle>Instasender API Configuration</CardTitle>
                <CardDescription>Enter your gateway details to enable WhatsApp notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <label className="text-sm font-bold text-slate-600 block mb-2">API Endpoint URL</label>
                    <Input value={settings.api_url} onChange={e => setSettings({...settings, api_url: e.target.value})} />
                </div>
                <div>
                    <label className="text-sm font-bold text-slate-600 block mb-2">API Key / Token</label>
                    <Input type="password" value={settings.api_key} onChange={e => setSettings({...settings, api_key: e.target.value})} placeholder="Enter your Instasender token" />
                </div>
                <div className="pt-4 border-t border-slate-200">
                    <label className="text-sm font-bold text-slate-600 block mb-2">Send Test Message</label>
                    <div className="flex items-center gap-2">
                         <Input value={testNumber} onChange={e => setTestNumber(e.target.value)} placeholder="e.g., 628123456789" className="max-w-xs" />
                         <Button variant="outline" onClick={handleTestMessage} disabled={testing}>
                            {testing ? <LoadingSpinner /> : <><Send className="w-4 h-4 mr-2" /> Send Test</>}
                        </Button>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end bg-slate-50 p-6 rounded-b-xl">
                <Button onClick={handleSaveSettings} disabled={saving}>
                    {saving ? <LoadingSpinner /> : <><Save className="w-4 h-4 mr-2" /> Save Settings</>}
                </Button>
            </CardFooter>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle>Templates</CardTitle>
                    <CardDescription>Select a notification to edit.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-1">
                    {Object.keys(templates).map(key => (
                        <button key={key} onClick={() => setSelectedTemplateKey(key)} className={cn("w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors", selectedTemplateKey === key ? "bg-[#003888] text-white" : "hover:bg-slate-100 text-slate-700")}>
                            {key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                        </button>
                    ))}
                </CardContent>
            </Card>

            <Card className="lg:col-span-2">
                 <CardHeader>
                    <CardTitle>Edit Message Template</CardTitle>
                 </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <label htmlFor={`enable-${selectedTemplateKey}`} className="text-sm font-bold text-slate-700">Enable this notification</label>
                         <input 
                            type="checkbox" 
                            id={`enable-${selectedTemplateKey}`}
                            checked={templates[selectedTemplateKey]?.enabled || false} 
                            onChange={(e) => handleTemplateChange(selectedTemplateKey, 'enabled', e.target.checked)}
                            className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                     </div>
                     <div>
                         <label className="text-sm font-bold text-slate-600 block mb-2">Message Content</label>
                         <textarea
                            className="w-full h-48 p-3 rounded-xl border-2 border-slate-200 bg-white text-sm focus-visible:outline-none focus-visible:border-[#003888]"
                            value={templates[selectedTemplateKey]?.message || ''}
                            onChange={(e) => handleTemplateChange(selectedTemplateKey, 'message', e.target.value)}
                         />
                         <div className="flex items-start gap-2 mt-2 text-xs text-slate-500">
                            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <p>Available variables: <code>{'{{name}}'}</code>, <code>{'{{email}}'}</code>, <code>{'{{link}}'}</code>, <code>{'{{package_name}}'}</code>.</p>
                         </div>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end bg-slate-50 p-6 rounded-b-xl">
                    <Button onClick={handleSaveTemplates} disabled={saving}>
                        {saving ? <LoadingSpinner /> : <><Save className="w-4 h-4 mr-2" /> Save Templates</>}
                    </Button>
                </CardFooter>
            </Card>
        </div>
      )}
    </div>
  );
};

export default SuperAdminWhatsappPage;
