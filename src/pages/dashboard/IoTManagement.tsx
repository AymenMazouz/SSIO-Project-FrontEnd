import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  Trash2, 
  Loader2, 
  Server, 
  Cpu, 
  KeyRound,
  Copy,
  AlertTriangle,
  RefreshCw,
  Eye,
  Download,
  FileSpreadsheet,
  FileText
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { 
  serviceGroupService, 
  deviceService, 
  sensorAccountService 
} from "@/api/services/iotService";
import type { 
  ServiceGroup, 
  Device, 
  SensorAccount,
  CreateSensorResponse,
  ResetSensorPasswordResponse 
} from "@/api/types";
import { exportToExcel, exportToPDF, exportDeviceDetailsToPDF } from "@/utils/exportUtils";

export default function IoTManagement() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("groups");
  
  // Service Groups state
  const [serviceGroups, setServiceGroups] = useState<ServiceGroup[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [deletingGroup, setDeletingGroup] = useState<ServiceGroup | null>(null);
  
  // Devices state
  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [deletingDevice, setDeletingDevice] = useState<Device | null>(null);
  
  // Sensor Accounts state
  const [sensors, setSensors] = useState<SensorAccount[]>([]);
  const [loadingSensors, setLoadingSensors] = useState(true);
  const [deletingSensor, setDeletingSensor] = useState<SensorAccount | null>(null);
  const [creatingCredentials, setCreatingCredentials] = useState(false);
  const [credentialsModal, setCredentialsModal] = useState<CreateSensorResponse | null>(null);
  const [resetPasswordModal, setResetPasswordModal] = useState<ResetSensorPasswordResponse | null>(null);
  const [resettingSensor, setResettingSensor] = useState<string | null>(null);

  // Fetch data based on active tab
  useEffect(() => {
    if (activeTab === "groups") fetchServiceGroups();
    else if (activeTab === "devices") fetchDevices();
    else if (activeTab === "sensors") fetchSensors();
  }, [activeTab]);

  // ==================== Service Groups ====================
  
  const fetchServiceGroups = async () => {
    try {
      setLoadingGroups(true);
      const response = await serviceGroupService.list();
      console.log("Service Groups API Response:", response);
      // Handle both { services: [...] } and direct array response
      const groups = Array.isArray(response) ? response : (response.services || []);
      setServiceGroups(groups);
    } catch (error: any) {
      console.error("Error fetching service groups:", error);
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de charger les groupes de services", 
        variant: "destructive" 
      });
    } finally {
      setLoadingGroups(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!deletingGroup) return;
    
    try {
      await serviceGroupService.delete(deletingGroup.resource, deletingGroup.apikey);
      setServiceGroups(serviceGroups.filter(g => g.apikey !== deletingGroup.apikey));
      toast({ title: "Succès", description: "Groupe de services supprimé" });
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de supprimer le groupe", 
        variant: "destructive" 
      });
    } finally {
      setDeletingGroup(null);
    }
  };

  // ==================== Devices ====================
  
  const fetchDevices = async () => {
    try {
      setLoadingDevices(true);
      const response = await deviceService.list();
      setDevices(response.devices || []);
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de charger les appareils", 
        variant: "destructive" 
      });
    } finally {
      setLoadingDevices(false);
    }
  };

  const handleDeleteDevice = async () => {
    if (!deletingDevice) return;
    
    try {
      await deviceService.delete(deletingDevice.device_id);
      setDevices(devices.filter(d => d.device_id !== deletingDevice.device_id));
      toast({ title: "Succès", description: "Appareil supprimé" });
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de supprimer l'appareil", 
        variant: "destructive" 
      });
    } finally {
      setDeletingDevice(null);
    }
  };

  // ==================== Sensor Accounts ====================
  
  const fetchSensors = async () => {
    try {
      setLoadingSensors(true);
      const response = await sensorAccountService.list();
      setSensors(response || []);
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de charger les comptes capteurs", 
        variant: "destructive" 
      });
    } finally {
      setLoadingSensors(false);
    }
  };

  const handleCreateSensor = async () => {
    try {
      setCreatingCredentials(true);
      const response = await sensorAccountService.create();
      setCredentialsModal(response);
      fetchSensors(); // Refresh list
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de créer le compte capteur", 
        variant: "destructive" 
      });
    } finally {
      setCreatingCredentials(false);
    }
  };

  const handleResetPassword = async (sensorId: string) => {
    try {
      setResettingSensor(sensorId);
      const response = await sensorAccountService.resetPassword(sensorId);
      setResetPasswordModal(response);
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de réinitialiser le mot de passe", 
        variant: "destructive" 
      });
    } finally {
      setResettingSensor(null);
    }
  };

  const handleDeleteSensor = async () => {
    if (!deletingSensor) return;
    
    try {
      await sensorAccountService.delete(deletingSensor.id);
      setSensors(sensors.filter(s => s.id !== deletingSensor.id));
      toast({ title: "Succès", description: "Compte capteur supprimé" });
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de supprimer le compte", 
        variant: "destructive" 
      });
    } finally {
      setDeletingSensor(null);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copié", description: `${label} copié dans le presse-papiers` });
  };

  // ==================== Export Functions ====================
  
  const handleExportServiceGroups = (format: 'excel' | 'pdf') => {
    const columns = [
      { key: 'apikey', label: 'API Key' },
      { key: 'entity_type', label: 'Type d\'entité' },
      { key: 'resource', label: 'Resource' },
    ];
    const data = serviceGroups.map(g => ({
      apikey: g.apikey,
      entity_type: g.entity_type,
      resource: g.resource,
    }));
    
    if (format === 'excel') {
      exportToExcel(data, columns, 'groupes-de-services');
    } else {
      exportToPDF(data, columns, 'groupes-de-services', 'Groupes de services IoT');
    }
  };

  const handleExportDevices = (format: 'excel' | 'pdf') => {
    const columns = [
      { key: 'device_id', label: 'Device ID' },
      { key: 'entity_name', label: 'Entity Name' },
      { key: 'entity_type', label: 'Type' },
      { key: 'transport', label: 'Transport' },
    ];
    const data = devices.map(d => ({
      device_id: d.device_id,
      entity_name: d.entity_name,
      entity_type: d.entity_type,
      transport: d.transport,
    }));
    
    if (format === 'excel') {
      exportToExcel(data, columns, 'appareils-iot');
    } else {
      exportToPDF(data, columns, 'appareils-iot', 'Appareils IoT');
    }
  };

  const handleExportDeviceDetails = (device: Device) => {
    exportDeviceDetailsToPDF(device, `appareil-${device.device_id}`);
  };

  const handleExportSensors = (format: 'excel' | 'pdf') => {
    const columns = [
      { key: 'id', label: 'Sensor ID' },
    ];
    const data = sensors.map(s => ({
      id: s.id,
    }));
    
    if (format === 'excel') {
      exportToExcel(data, columns, 'comptes-capteurs');
    } else {
      exportToPDF(data, columns, 'comptes-capteurs', 'Comptes capteurs (Keyrock)');
    }
  };

  return (
    <DashboardLayout title="Configuration IoT">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="groups" className="flex items-center gap-2">
            <Server className="h-4 w-4" />
            Groupes de services
          </TabsTrigger>
          <TabsTrigger value="devices" className="flex items-center gap-2">
            <Cpu className="h-4 w-4" />
            Appareils
          </TabsTrigger>
          <TabsTrigger value="sensors" className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            Comptes capteurs
          </TabsTrigger>
        </TabsList>

        {/* ==================== Service Groups Tab ==================== */}
        <TabsContent value="groups">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Groupes de services</CardTitle>
                <CardDescription>
                  Définissez les types d'appareils et comment leurs données doivent être interprétées
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Exporter
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleExportServiceGroups('excel')}>
                      <FileSpreadsheet className="mr-2 h-4 w-4" />
                      Exporter en Excel
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExportServiceGroups('pdf')}>
                      <FileText className="mr-2 h-4 w-4" />
                      Exporter en PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={() => navigate("/dashboard/iot/groups/new")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nouveau groupe
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingGroups ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : serviceGroups.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Aucun groupe de services configuré
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>API Key</TableHead>
                      <TableHead>Type d'entité</TableHead>
                      <TableHead>Resource</TableHead>
                      <TableHead>Attributs</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {serviceGroups.map((group) => (
                      <TableRow key={group.apikey}>
                        <TableCell className="font-mono text-sm">{group.apikey}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{group.entity_type}</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{group.resource}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {group.attributes.map((attr) => (
                              <Badge key={attr.object_id} variant="outline" className="text-xs">
                                {attr.name} ({attr.type})
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingGroup(group)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== Devices Tab ==================== */}
        <TabsContent value="devices">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Appareils IoT</CardTitle>
                <CardDescription>
                  Capteurs physiques provisionnés qui envoient des données
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Exporter
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleExportDevices('excel')}>
                      <FileSpreadsheet className="mr-2 h-4 w-4" />
                      Exporter en Excel
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExportDevices('pdf')}>
                      <FileText className="mr-2 h-4 w-4" />
                      Exporter en PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={() => navigate("/dashboard/iot/devices/new")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Provisionner un appareil
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingDevices ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : devices.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Aucun appareil provisionné
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Device ID</TableHead>
                      <TableHead>Entity Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Transport</TableHead>
                      <TableHead>Attributs</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {devices.map((device) => (
                      <TableRow key={device.device_id}>
                        <TableCell className="font-mono text-sm">{device.device_id}</TableCell>
                        <TableCell className="font-mono text-xs">{device.entity_name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{device.entity_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{device.transport}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {device.attributes.map((attr) => (
                              <Badge key={attr.object_id} variant="outline" className="text-xs">
                                {attr.name}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleExportDeviceDetails(device)}
                            title="Exporter les détails"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/dashboard/iot/devices/${device.device_id}`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingDevice(device)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== Sensor Accounts Tab ==================== */}
        <TabsContent value="sensors">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Comptes capteurs (Keyrock)</CardTitle>
                <CardDescription>
                  Identifiants d'authentification pour les appareils IoT physiques
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Exporter
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleExportSensors('excel')}>
                      <FileSpreadsheet className="mr-2 h-4 w-4" />
                      Exporter en Excel
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExportSensors('pdf')}>
                      <FileText className="mr-2 h-4 w-4" />
                      Exporter en PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={handleCreateSensor} disabled={creatingCredentials}>
                  {creatingCredentials ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Créer un compte
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingSensors ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : sensors.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Aucun compte capteur créé
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sensor ID</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sensors.map((sensor) => (
                      <TableRow key={sensor.id}>
                        <TableCell className="font-mono text-sm">{sensor.id}</TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleResetPassword(sensor.id)}
                            disabled={resettingSensor === sensor.id}
                          >
                            {resettingSensor === sensor.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <RefreshCw className="mr-1 h-4 w-4" />
                            )}
                            Réinitialiser MDP
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingSensor(sensor)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ==================== Delete Confirmation Dialogs ==================== */}
      
      {/* Delete Service Group */}
      <AlertDialog open={!!deletingGroup} onOpenChange={() => setDeletingGroup(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le groupe de services</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le groupe "{deletingGroup?.entity_type}" ?
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteGroup} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Device */}
      <AlertDialog open={!!deletingDevice} onOpenChange={() => setDeletingDevice(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer l'appareil</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer l'appareil "{deletingDevice?.device_id}" ?
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDevice} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Sensor */}
      <AlertDialog open={!!deletingSensor} onOpenChange={() => setDeletingSensor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le compte capteur</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le compte "{deletingSensor?.id}" ?
              L'appareil physique ne pourra plus s'authentifier.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSensor} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ==================== Credentials Modal ==================== */}
      <Dialog open={!!credentialsModal} onOpenChange={() => setCredentialsModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
              SAUVEGARDEZ CES IDENTIFIANTS
            </DialogTitle>
            <DialogDescription>
              Ces identifiants doivent être stockés sur l'appareil IoT physique.
              <strong className="block mt-2 text-destructive">
                Le mot de passe ne pourra plus être récupéré !
              </strong>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Sensor ID</label>
              <div className="flex gap-2 mt-1">
                <Input value={credentialsModal?.sensorId || ""} readOnly className="font-mono" />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(credentialsModal?.sensorId || "", "Sensor ID")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Mot de passe</label>
              <div className="flex gap-2 mt-1">
                <Input value={credentialsModal?.password || ""} readOnly className="font-mono" />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(credentialsModal?.password || "", "Mot de passe")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setCredentialsModal(null)} className="w-full">
              J'ai sauvegardé les identifiants
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ==================== Reset Password Modal ==================== */}
      <Dialog open={!!resetPasswordModal} onOpenChange={() => setResetPasswordModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
              NOUVEAU MOT DE PASSE
            </DialogTitle>
            <DialogDescription>
              Mettez à jour l'appareil physique avec ce nouveau mot de passe.
              <strong className="block mt-2 text-destructive">
                L'ancien mot de passe ne fonctionnera plus !
              </strong>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Sensor ID</label>
              <div className="flex gap-2 mt-1">
                <Input value={resetPasswordModal?.sensorId || ""} readOnly className="font-mono" />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(resetPasswordModal?.sensorId || "", "Sensor ID")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Nouveau mot de passe</label>
              <div className="flex gap-2 mt-1">
                <Input value={resetPasswordModal?.newPassword || ""} readOnly className="font-mono" />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(resetPasswordModal?.newPassword || "", "Mot de passe")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setResetPasswordModal(null)} className="w-full">
              J'ai mis à jour l'appareil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
