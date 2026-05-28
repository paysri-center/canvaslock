
import React from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../../types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import { buttonVariants } from '../ui/Button';
import { ArrowRight, Key, Calendar } from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <Card className="flex flex-col h-full shadow-sm hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle className="text-slate-800">{project.name}</CardTitle>
        <CardDescription className="font-medium">{project.description || 'No description provided.'}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex items-center text-sm text-slate-600 font-medium">
          <Key className="w-4 h-4 mr-2 text-[#003888]" />
          <span>{/* Placeholder for license count */} Licenses</span>
        </div>
        <div className="flex items-center text-sm text-slate-600 font-medium">
          <Calendar className="w-4 h-4 mr-2 text-[#003888]" />
          <span>Created on {formatDate(project.created_at)}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Link 
          to={`/projects/${project.id}`} 
          className={cn(
            buttonVariants({ variant: 'default' }), 
            "w-full flex items-center justify-center whitespace-nowrap"
          )}
        >
          Manage Project <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </CardFooter>
    </Card>
  );
};

export default ProjectCard;
