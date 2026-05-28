
import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { Project } from '../../types';
import ProjectCard from '../projects/ProjectCard';
import LoadingSpinner from '../shared/LoadingSpinner';
import { buttonVariants } from '../ui/Button';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { cn } from '../../lib/utils';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const data = await apiService.getProjects();
        setProjects(data);
      } catch (error) {
        console.error("Failed to fetch projects", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Your Projects</h1>
            <p className="text-slate-500 font-medium">Manage your applications and their licenses.</p>
        </div>
        <Link 
          to="/projects/new" 
          className={cn(buttonVariants({ variant: 'default' }), "flex items-center whitespace-nowrap")}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner className="h-8 w-8 text-slate-500" />
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-slate-300 rounded-lg">
          <h2 className="text-xl font-semibold text-slate-700">No Projects Yet</h2>
          <p className="text-slate-500 mt-2 font-medium">Get started by creating your first project.</p>
          <Link to="/projects/new" className={cn(buttonVariants(), "mt-6")}>
            Create Project
          </Link>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
