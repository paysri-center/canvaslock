import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { apiService } from '../../services/apiService';
import { useToast } from '../ui/use-toast';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Info } from 'lucide-react';

const NewProjectPage: React.FC = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [appLink, setAppLink] = useState('');
  const [sourceCode, setSourceCode] = useState('');
  const [maxDevices, setMaxDevices] = useState(5);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Perbaikan: Gunakan TextEncoder modern untuk enkripsi UTF-8 ke Base64 yang robust.
      const utf8Bytes = new TextEncoder().encode(sourceCode);
      const encrypted_source_code = btoa(String.fromCharCode.apply(null, Array.from(utf8Bytes)));
      
      await apiService.createProject({
        name,
        description,
        app_link: appLink,
        encrypted_source_code,
        is_active: true,
        max_devices: maxDevices
      });
      
      toast({
        title: 'Project Created!',
        description: `"${name}" has been successfully created.`,
      });
      navigate('/projects');
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to create project.';
        toast({
            title: 'Error',
            description: errorMessage,
            variant: 'destructive',
        });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Create New Project</h1>
      <p className="text-slate-500 mb-6">Set up a new application to protect with CanvasLock.</p>
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Column */}
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Project Details</CardTitle>
                        <CardDescription>
                        This information helps you identify your projects.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label htmlFor="name" className="text-sm font-bold text-slate-600 block mb-2">Project Name</label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="My Gemini App" />
                        </div>
                        <div>
                            <label htmlFor="description" className="text-sm font-bold text-slate-600 block mb-2">Description (Optional)</label>
                            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of your project." />
                        </div>
                        <div>
                            <label htmlFor="appLink" className="text-sm font-bold text-slate-600 block mb-2">App Link (Optional)</label>
                            <Input id="appLink" value={appLink} onChange={(e) => setAppLink(e.target.value)} placeholder="https://aistudio.google.com/app/..." />
                        </div>
                         <div>
                            <label htmlFor="maxDevices" className="text-sm font-bold text-slate-600 block mb-2">Max Devices per License</label>
                            <Input 
                                id="maxDevices" 
                                type="number"
                                value={maxDevices} 
                                onChange={(e) => setMaxDevices(Math.max(1, parseInt(e.target.value) || 1))} 
                                min="1"
                                required 
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
                 <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Source Code</CardTitle>
                        <CardDescription>
                            Your application's source code will be encrypted and protected.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl text-xs text-blue-800 mb-2 flex gap-2">
                            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span>
                            For multi-file applications (e.g., from AI Studio), please bundle them into a single HTML file before pasting the code here.
                            </span>
                        </div>
                        <textarea
                            id="sourceCode"
                            value={sourceCode}
                            onChange={(e) => setSourceCode(e.target.value)}
                            required
                            placeholder="Paste your application's single-file source code here."
                            className="w-full h-48 p-3 rounded-xl border-2 border-slate-200 bg-white text-sm font-mono focus-visible:outline-none focus-visible:border-[#003888] focus-visible:ring-4 focus-visible:ring-[#003888]/10"
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
        
        <div className="flex justify-end pt-6">
            <Button type="submit" disabled={loading} size="lg">
            {loading ? <LoadingSpinner /> : 'Create Project'}
            </Button>
        </div>
      </form>
    </div>
  );
};

export default NewProjectPage;
