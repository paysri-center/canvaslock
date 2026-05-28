
import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { useToast } from '../ui/use-toast';
import { Copy, Check } from 'lucide-react';

interface LoaderScriptGeneratorProps {
  licenseKey: string;
}

export default function LoaderScriptGenerator({ licenseKey }: LoaderScriptGeneratorProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const apiURL = window.location.origin.replace('http://', 'https://') + '/api/verify-license';

  const script = `<!-- CanvasLock Protection Script -->
<div id="canvas-lock-loader">Loading your secure application...</div>
<script>
(function() {
  const LICENSE_KEY = '${licenseKey}';
  const API_URL = '${apiURL}'; // This should point to your live API endpoint

  // A simple device fingerprint
  function generateFingerprint() {
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return 'no_canvas';
        const txt = 'CanvasLockFingerprint-1.0';
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#f60';
        ctx.fillRect(125, 1, 62, 20);
        ctx.fillStyle = '#069';
        ctx.fillText(txt, 2, 15);
        const canvasData = canvas.toDataURL();

        return btoa(
            navigator.userAgent +
            (navigator.language || '') +
            screen.width + 'x' + screen.height +
            new Date().getTimezoneOffset() +
            (navigator.hardwareConcurrency || 0) +
            canvasData
        );
    } catch(e) {
        return 'fingerprint_error';
    }
  }

  // Verify license and load content
  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      license_key: LICENSE_KEY,
      device_fingerprint: generateFingerprint()
    })
  })
  .then(res => res.json())
  .then(data => {
    const container = document.getElementById('canvas-lock-loader');
    if (!container) return;
    
    if (data.valid && data.source_code) {
      // Decode source code and inject it (Supports UTF-8)
      try {
        const decodedSource = decodeURIComponent(escape(atob(data.source_code)));
        container.innerHTML = decodedSource;
      } catch (e) {
        // Fallback for simple ASCII
        container.innerHTML = atob(data.source_code);
      }
    } else {
      container.innerHTML = 
        '<div style="color:#f87171;padding:20px;border:1px solid #b91c1c;border-radius:8px;background-color:#1e293b;">' +
        '<h3 style="font-size:1.125rem;font-weight:600;margin-bottom:8px;">License Validation Failed</h3>' +
        '<p style="font-size:0.875rem;">' + (data.error || 'Invalid license key or access denied.') + '</p>' +
        '</div>';
    }
  })
  .catch(err => {
    console.error('CanvasLock: License verification request failed.', err);
    const container = document.getElementById('canvas-lock-loader');
    if(container) {
      container.innerHTML = 
        '<div style="color:#f87171;">Error: Unable to connect to the license verification service.</div>';
    }
  });
})();
</script>
<!-- End CanvasLock Script -->
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    toast({
      title: 'Copied!',
      description: 'Loader script copied to clipboard.',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Loader Script</CardTitle>
        <CardDescription>
          Paste this script into your HTML file. It will verify the license and load your protected application content.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <pre className="bg-slate-950 text-slate-300 p-4 rounded-lg overflow-x-auto text-sm max-h-64">
            <code>{script}</code>
          </pre>
          <Button
            onClick={handleCopy}
            className="absolute top-3 right-3"
            size="sm"
            variant="secondary"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
