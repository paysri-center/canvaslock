
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { MailketingSettings, EmailTemplatesConfig } from '../../types';
import { Mail, Save, Send, Info, Server } from 'lucide-react';
import { cn } from '../../lib/utils';

// --- Default Configurations ---
const defaultMailketing: MailketingSettings = {
  api_token: '',
  from_name: 'CanvasLock Admin',
  from_email: 'admin@canvaslock.com',
};

const defaultTemplates: EmailTemplatesConfig = {
  welcome_email: {
    subject: 'Welcome to CanvasLock!',
    body: 'Hi {{name}},\n\nWelcome to CanvasLock. We are excited to have you on board.\n\nBest,\nCanvasLock Team'
  },
  reset_password: {
    subject: 'Reset Your Password',
    body: 'Hi {{name}},\n\nClick here to reset your password: {{link}}\n\nIf you did not request this, please ignore this email.'
  },
  purchase_success: {
    subject: 'Purchase Successful',
    body: 'Hi {{name}},\n\nThank you for purchasing {{package_name}}. Your quota has been updated.'
  },
  payment_pending: {
    subject: 'Payment Pending',
    body: 'Hi {{name}},\n\nWe have received your order for {{package_name}}. Please complete the payment to activate your credits.'
  }
};

const SuperAdminSmtpPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'templates'>('settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  
  const [mailketingConfig, setMailketingConfig] = useState<MailketingSettings>(defaultMailketing);
  const [templates, setTemplates] = useState<EmailTemplatesConfig>(defaultTemplates);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('welcome_email');
  const [testRecipient, setTestRecipient] = useState('');

  const { toast } = useToast();

  useEffect(() => {
    const fetchConfig = async () => {
        setLoading(true);
        try {
            const [savedMailketing, savedTemplates] = await Promise.all([
                apiService.getSystemConfig('mailketing_settings'),
                apiService.getSystemConfig('email_templates')
            ]);
            
            if (savedMailketing) setMailketingConfig(savedMailketing);
            if (savedTemplates) setTemplates(savedTemplates);
        } catch (error) {
            console.error("Failed to load Mailketing config", error);
        } finally {
            setLoading(false);
        }
    };
    fetchConfig();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
        await apiService.saveSystemConfig('mailketing_settings', mailketingConfig);
        toast({ title: 'Settings Saved', description: 'Mailketing API configuration updated.' });
    } catch (error) {
        toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
    } finally {
        setSaving(false);
    }
  };

  const handleSaveTemplates = async () => {
    setSaving(true);
    try {
        await apiService.saveSystemConfig('email_templates', templates);
        toast({ title: 'Templates Saved', description: 'Email notification templates updated.' });
    } catch (error) {
        toast({ title: 'Error', description: 'Failed to save templates.', variant: 'destructive' });
    } finally {
        setSaving(false);
    }
  };

  const handleTestEmail = async () => {
      if (!testRecipient) {
          toast({ title: 'Validation Error', description: 'Please enter a recipient email address for testing.', variant: 'destructive' });
          return;
      }

      setTesting(true);
      try {
          await apiService.testMailketingEmail(testRecipient);
          toast({ title: 'Test Sent', description: `Request sent to Mailketing for ${testRecipient}. Check inbox or spam.` });
      } catch (error) {
           toast({ 
              title: 'Test Failed', 
              description: error instanceof Error ? error.message : 'Could not send test email.', 
              variant: 'destructive' 
          });
      } finally {
          setTesting(false);
      }
  };

  const handleTemplateChange = (key: string, field: 'subject' | 'body', value: string) => {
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
        <h1 className="text-3xl font-bold text-slate-800">Email Integration</h1>
        <p className="text-slate-500 font-medium">Configure Mailketing API and notification templates.</p>
      </div>

      <div className="flex space-x-2 border-b border-slate-200">
        <button
            onClick={() => setActiveTab('settings')}
            className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                activeTab === 'settings' ? "border-[#003888] text-[#003888]" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
        >
            Mailketing API
        </button>
        <button
            onClick={() => setActiveTab('templates')}
             className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                activeTab === 'templates' ? "border-[#003888] text-[#003888]" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
        >
            Notification Templates
        </button>
      </div>

      {activeTab === 'settings' ? (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Server className="w-5 h-5 text-slate-500"/>
                    Mailketing Configuration
                </CardTitle>
                <CardDescription>Enter your Mailketing API Token to enable email delivery.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <label className="text-sm font-bold text-slate-600 block mb-2">API Token</label>
                    <Input 
                        type="password"
                        value={mailketingConfig.api_token} 
                        onChange={e => setMailketingConfig({...mailketingConfig, api_token: e.target.value})} 
                        placeholder="Paste your Mailketing API Token here" 
                        className="font-mono text-slate-700"
                    />
                    <p className="text-xs text-slate-400 mt-1">Found in Mailketing Dashboard &gt; Integration.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-bold text-slate-600 block mb-2">Sender Name (From Name)</label>
                        <Input 
                            value={mailketingConfig.from_name} 
                            onChange={e => setMailketingConfig({...mailketingConfig, from_name: e.target.value})} 
                            placeholder="CanvasLock Admin" 
                        />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-slate-600 block mb-2">Sender Email (From Email)</label>
                        <Input 
                            value={mailketingConfig.from_email} 
                            onChange={e => setMailketingConfig({...mailketingConfig, from_email: e.target.value})} 
                            placeholder="sender@yourdomain.com" 
                        />
                         <p className="text-xs text-slate-400 mt-1">Must be a verified sender in Mailketing.</p>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4">
                    <label className="text-sm font-bold text-slate-700 block mb-3">Test Configuration</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                         <Input 
                            value={testRecipient} 
                            onChange={e => setTestRecipient(e.target.value)} 
                            placeholder="Enter recipient email for testing..." 
                            className="flex-grow bg-white"
                        />
                        <Button variant="outline" onClick={handleTestEmail} disabled={testing} className="whitespace-nowrap">
                            {testing ? <LoadingSpinner /> : <><Send className="w-4 h-4 mr-2" /> Send Test Email</>}
                        </Button>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end bg-slate-50 p-6 rounded-b-xl border-t border-slate-100">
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
                    <CardDescription>Select a template to edit.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-1">
                    {Object.keys(templates).map(key => (
                        <button
                            key={key}
                            onClick={() => setSelectedTemplateKey(key)}
                            className={cn(
                                "w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                selectedTemplateKey === key 
                                    ? "bg-[#003888] text-white" 
                                    : "hover:bg-slate-100 text-slate-700"
                            )}
                        >
                            {key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                        </button>
                    ))}
                </CardContent>
            </Card>

            <Card className="lg:col-span-2">
                 <CardHeader>
                    <CardTitle>Edit Template</CardTitle>
                    <CardDescription>Supports basic dynamic variables like {'{{name}}'}.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label className="text-sm font-bold text-slate-600 block mb-2">Subject Line</label>
                        <Input 
                            value={templates[selectedTemplateKey]?.subject || ''} 
                            onChange={(e) => handleTemplateChange(selectedTemplateKey, 'subject', e.target.value)}
                        />
                    </div>
                    <div>
                         <label className="text-sm font-bold text-slate-600 block mb-2">Email Body</label>
                         <textarea
                            className="w-full h-64 p-3 rounded-xl border-2 border-slate-200 bg-white text-sm focus-visible:outline-none focus-visible:border-[#003888]"
                            value={templates[selectedTemplateKey]?.body || ''}
                            onChange={(e) => handleTemplateChange(selectedTemplateKey, 'body', e.target.value)}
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

export default SuperAdminSmtpPage;
