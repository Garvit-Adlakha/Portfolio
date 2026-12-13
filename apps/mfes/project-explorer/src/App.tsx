import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  PROJECTS,
  SKILLS,
  type ProjectCategory,
  type ProjectItem,
} from '@portfolio/data';
import {
  AnimatedGradientText,
  Badge,
  BlurFade,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  MagicCard,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@portfolio/ui';
import '@portfolio/ui/tokens.css';
import './index.css';

export interface ProjectExplorerProps {
  embedded?: boolean;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Full Stack',
  'AI / ML',
  'Algorithms',
  'Freelance',
];

const ProjectThumbnail: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-emerald-950/80 via-zinc-900 to-cyan-950/60 p-4 text-center">
        <div className="space-y-1">
          <FolderGit2 className="mx-auto h-8 w-8 text-emerald-400/80" />
          <p className="text-xs font-medium text-zinc-300">{project.title}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={project.imgSrc}
      alt={project.title}
      onError={() => setImgFailed(true)}
      className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
    />
  );
};

export const App: React.FC<ProjectExplorerProps> = ({ embedded = false }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [showSkills, setShowSkills] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((project) => {
      const matchesCat = category === 'All' || project.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className={embedded ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 p-6 sm:p-8'}>
      {/* Header */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <AnimatedGradientText>
                <Sparkles className="inline h-3 w-3 text-emerald-300" /> MFE Remote · project_explorer
              </AnimatedGradientText>
              {!embedded && <Badge variant="outline">Standalone Mode</Badge>}
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Project Explorer</h2>
            <p className="text-sm text-muted-foreground">
              Filter {PROJECTS.length} shipped applications, ML systems, and algorithmic builds.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowSkills((s) => !s)}
            className="self-start sm:self-auto"
          >
            <Layers className="h-4 w-4 text-primary" />
            {showSkills ? 'Hide Tech Matrix' : 'View Tech Matrix'}
          </Button>
        </CardContent>
      </Card>

      {/* Collapsible Skills Matrix */}
      {showSkills && (
        <BlurFade>
          <Card>
            <CardContent className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {SKILLS.map((group) => (
                <div
                  key={group.category}
                  className="space-y-2.5 rounded-xl border border-border/80 bg-background/60 p-4"
                >
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <Badge key={item.name} variant="secondary" className="rounded-lg font-normal">
                        {item.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </BlurFade>
      )}

      {/* Search & Category Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={category}
          onValueChange={(val) => setCategory(val as 'All' | ProjectCategory)}
        >
          <TabsList>
            {CATEGORIES.map((cat) => (
              <TabsTrigger key={cat} value={cat}>
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title or tag (e.g. MERN, YOLO)..."
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Project Spotlight Grid */}
      {filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            No projects match "{query}". Try clearing the search filter.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <BlurFade key={project.id} delayMs={index * 45}>
              <MagicCard
                role="button"
                tabIndex={0}
                onClick={() => setSelected(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(project);
                  }
                }}
                className="flex h-full cursor-pointer flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="relative overflow-hidden border-b border-border/80">
                  <ProjectThumbnail project={project} />
                  <Badge
                    variant="secondary"
                    className="absolute right-3 top-3 bg-background/85 backdrop-blur"
                  >
                    {project.category}
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold text-foreground group-hover:text-primary">
                        {project.title}
                      </h3>
                      {project.isLiveDemo && (
                        <Badge variant="success" className="shrink-0 rounded px-1.5 py-0 text-[10px]">
                          LIVE
                        </Badge>
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="rounded-md px-2 py-0 text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      )}

      {/* Accessible Radix Dialog Detail View */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                  {selected.category}
                </span>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription className="pt-1 text-sm leading-relaxed text-zinc-300">
                  {selected.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Key Highlights
                </p>
                <ul className="space-y-2">
                  {selected.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-zinc-300">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {selected.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="rounded-lg">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <DialogFooter className="border-t border-border pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button asChild size="sm">
                  <a href={selected.projectLink} target="_blank" rel="noopener noreferrer">
                    {selected.isLiveDemo ? 'Open Live App' : 'View on GitHub'}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default App;
