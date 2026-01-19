import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Shield, 
  Cpu, 
  BarChart3, 
  Lock, 
  Users, 
  Zap,
  ChevronRight,
  CheckCircle,
  Globe,
  Database,
  Eye,
  Bell
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun } from "lucide-react";

const features = [
  {
    icon: Cpu,
    title: "Gestion IoT Avancée",
    description: "Connectez et gérez vos capteurs IoT en temps réel avec le standard FIWARE et NGSI-LD."
  },
  {
    icon: Shield,
    title: "Sécurité Renforcée",
    description: "Authentification OAuth2, gestion des accès via Keyrock et Wilma PEP Proxy."
  },
  {
    icon: BarChart3,
    title: "Tableau de Bord Interactif",
    description: "Visualisez vos données en temps réel avec des graphiques dynamiques et indicateurs."
  },
  {
    icon: Lock,
    title: "Contrôle d'Accès Granulaire",
    description: "Définissez des rôles et permissions précis avec AuthZForce PDP."
  },
  {
    icon: Users,
    title: "Gestion Multi-Utilisateurs",
    description: "Administrateurs, opérateurs et utilisateurs avec des privilèges adaptés."
  },
  {
    icon: Zap,
    title: "Détection d'Intrusion IA",
    description: "Module IDS basé sur l'intelligence artificielle pour la cybersécurité."
  }
];

const capabilities = [
  "Collecte de données environnementales (température, humidité, qualité de l'air)",
  "Jumeau numérique pour surveillance en temps réel",
  "API REST sécurisée pour l'ingestion des données",
  "Déploiement containerisé avec Docker",
  "Historique et export des données",
  "Alertes et notifications configurables"
];

const stats = [
  { value: "99.9%", label: "Disponibilité" },
  { value: "< 100ms", label: "Latence" },
  { value: "OAuth2", label: "Sécurité" },
  { value: "24/7", label: "Monitoring" }
];

export default function Landing() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <Cpu className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">SSIO Platform</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
              Fonctionnalités
            </a>
            <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">
              À propos
            </a>
            <a href="#architecture" className="text-muted-foreground hover:text-foreground transition-colors">
              Architecture
            </a>
            <a href="#team" className="text-muted-foreground hover:text-foreground transition-colors">
              Équipe
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button onClick={() => navigate("/login")}>
              Se connecter
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
            <Globe className="h-4 w-4" />
            <span className="text-sm font-medium">Plateforme IoT basée sur FIWARE</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Plateforme d'acquisition de données{" "}
            <span className="text-primary">IoT sécurisée</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Une solution complète pour la collecte, la gestion et la visualisation des données 
            provenant de capteurs connectés dans le cadre d'un jumeau numérique.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => navigate("/login")} className="text-lg px-8">
              Accéder au Dashboard
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8">
              En savoir plus
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Fonctionnalités Principales</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Une plateforme complète pour la gestion sécurisée de vos infrastructures IoT
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Jumeau Numérique pour Infrastructures Intelligentes
              </h2>
              <p className="text-muted-foreground mb-6">
                Le jumeau numérique est une représentation virtuelle d'un système ou d'un 
                environnement connecté, permettant de surveiller et d'analyser le fonctionnement 
                d'infrastructures physiques en temps réel grâce aux données collectées par des capteurs IoT.
              </p>
              <ul className="space-y-3">
                {capabilities.map((capability, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>{capability}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-6 text-center">
                <Database className="h-10 w-10 text-primary mx-auto mb-3" />
                <h4 className="font-semibold">Context Broker</h4>
                <p className="text-sm text-muted-foreground mt-1">Orion NGSI-LD</p>
              </Card>
              <Card className="p-6 text-center">
                <Lock className="h-10 w-10 text-primary mx-auto mb-3" />
                <h4 className="font-semibold">IAM</h4>
                <p className="text-sm text-muted-foreground mt-1">Keyrock OAuth2</p>
              </Card>
              <Card className="p-6 text-center">
                <Eye className="h-10 w-10 text-primary mx-auto mb-3" />
                <h4 className="font-semibold">Monitoring</h4>
                <p className="text-sm text-muted-foreground mt-1">Temps réel</p>
              </Card>
              <Card className="p-6 text-center">
                <Bell className="h-10 w-10 text-primary mx-auto mb-3" />
                <h4 className="font-semibold">Alertes</h4>
                <p className="text-sm text-muted-foreground mt-1">Notifications</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Architecture FIWARE</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Déploiement containerisé basé sur l'écosystème FIWARE
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-4 gap-4">
              <Card className="p-4 text-center border-primary/50 bg-primary/5">
                <Cpu className="h-8 w-8 text-primary mx-auto mb-2" />
                <h4 className="font-semibold text-sm">Capteurs IoT</h4>
                <p className="text-xs text-muted-foreground mt-1">Température, Humidité, CO2</p>
              </Card>
              <Card className="p-4 text-center">
                <Database className="h-8 w-8 text-primary mx-auto mb-2" />
                <h4 className="font-semibold text-sm">IoT Agent</h4>
                <p className="text-xs text-muted-foreground mt-1">Protocoles IoT</p>
              </Card>
              <Card className="p-4 text-center">
                <Globe className="h-8 w-8 text-primary mx-auto mb-2" />
                <h4 className="font-semibold text-sm">Orion Broker</h4>
                <p className="text-xs text-muted-foreground mt-1">NGSI-LD API</p>
              </Card>
              <Card className="p-4 text-center border-primary/50 bg-primary/5">
                <BarChart3 className="h-8 w-8 text-primary mx-auto mb-2" />
                <h4 className="font-semibold text-sm">Dashboard</h4>
                <p className="text-xs text-muted-foreground mt-1">Visualisation</p>
              </Card>
            </div>
            <div className="flex justify-center mt-4">
              <Card className="p-4 text-center w-full max-w-md">
                <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                <h4 className="font-semibold text-sm">Sécurité : Keyrock + Wilma + AuthZForce</h4>
                <p className="text-xs text-muted-foreground mt-1">Authentification & Autorisation OAuth2</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Prêt à démarrer ?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Accédez au tableau de bord pour gérer vos capteurs IoT et visualiser vos données en temps réel.
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={() => navigate("/login")}
            className="text-lg px-8"
          >
            Accéder à la plateforme
            <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Notre Équipe</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Projet réalisé par l'équipe ITouch dans le cadre du Master 2 - Systèmes et Services pour l'Internet des Objets (SSIO)
            </p>
            <p className="text-muted-foreground mt-2 font-medium">
              Université Gustave Eiffel
            </p>
          </div>
          
          <div className="mb-12">
            <h3 className="text-2xl font-semibold text-center mb-8">Équipe de Développement - ITouch</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
              <a href="https://www.linkedin.com/in/abderrahmane-aimen-mazouz-95369b1b9/" target="_blank" rel="noopener noreferrer" className="block">
                <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/50 cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="h-24 w-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-colors">
                      <img 
                        src="/team/mazouz.jfif" 
                        alt="Mazouz A. Aimen" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <h3 className="font-semibold mb-1">Mazouz A. Aimen</h3>
                    <p className="text-sm text-primary font-medium">Chef d'Équipe</p>
                  </CardContent>
                </Card>
              </a>

              <a href="https://www.linkedin.com/in/yasmine-ghouar-8a138b252/" target="_blank" rel="noopener noreferrer" className="block">
                <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/50 cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="h-24 w-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-colors">
                      <img 
                        src="/team/ghouar.jfif" 
                        alt="Ghouar Yasmine" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <h3 className="font-semibold mb-1">Ghouar Yasmine</h3>
                    <p className="text-sm text-muted-foreground">Membre de l'équipe</p>
                  </CardContent>
                </Card>
              </a>

              <a href="https://www.linkedin.com/in/ahmed-yanis-djouima-a82913273/" target="_blank" rel="noopener noreferrer" className="block">
                <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/50 cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="h-24 w-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-colors">
                      <img 
                        src="/team/djouima.jfif" 
                        alt="Djouima Ahmed Yanis" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <h3 className="font-semibold mb-1">Djouima Ahmed Yanis</h3>
                    <p className="text-sm text-muted-foreground">Membre de l'équipe</p>
                  </CardContent>
                </Card>
              </a>

              <a href="https://www.linkedin.com/in/z-nirak/" target="_blank" rel="noopener noreferrer" className="block">
                <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/50 cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="h-24 w-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-colors">
                      <img 
                        src="/team/nirak.jfif" 
                        alt="Nirak Zineddine" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <h3 className="font-semibold mb-1">Nirak Zineddine</h3>
                    <p className="text-sm text-muted-foreground">Membre de l'équipe</p>
                  </CardContent>
                </Card>
              </a>
            </div>
          </div>

          <div className="mb-12">
            <h3 className="text-2xl font-semibold text-center mb-8">Clients - Laboratoire IGM</h3>
            <div className="flex flex-col md:flex-row gap-8 max-w-5xl mx-auto items-center">
              <div className="flex-1 w-[full] space-y-6">
                <a href="https://www.linkedin.com/in/ilyes-ahmim-6b3962250/" target="_blank" rel="noopener noreferrer" className="block">
                  <div className="border-l-4 border-primary pl-6 py-3 bg-primary/5 rounded-r-lg hover:bg-primary/10 transition-colors cursor-pointer">
                    <h4 className="font-bold text-lg mb-1">Ilyes Ahmim</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Ph.D. in Cybersecurity | Secure Cloud & IoT Architect | Zero Trust, IAM, MFA & SecOps | AWS Certified & CCSK | EBIOS RM
                    </p>
                  </div>
                </a>

                <a href="https://www.linkedin.com/in/arjunvaratharajah/" target="_blank" rel="noopener noreferrer" className="block">
                  <div className="border-l-4 border-primary pl-6 py-3 bg-primary/5 rounded-r-lg hover:bg-primary/10 transition-colors cursor-pointer">
                    <h4 className="font-bold text-lg mb-1">Arjun Varatharajah</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Ingénieur d'Études – Ingénieur Logiciel Fullstack (Python / React)
                    </p>
                  </div>
                </a>

                <a href="https://www.linkedin.com/in/gauthier-le-tat-58a548171/" target="_blank" rel="noopener noreferrer" className="block">
                  <div className="border-l-4 border-primary pl-6 py-3 bg-primary/5 rounded-r-lg hover:bg-primary/10 transition-colors cursor-pointer">
                    <h4 className="font-bold text-lg mb-1">Gauthier Le Tat</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Ph.D. Student in Computer Science
                    </p>
                  </div>
                </a>
              </div>

              <div className="flex-shrink-0">
                   <img 
                          src="/team/igmUGE.png" 
                          alt="Laboratoire IGM" 
                          className="h-full w-auto object-contain"
                        />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Cpu className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">SSIO Platform</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Projet Master M2 SSIO - Université Gustave Eiffel - 2025-2026
            </p>
            <p className="text-sm text-muted-foreground">
              © 2026 Plateforme IoT. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
