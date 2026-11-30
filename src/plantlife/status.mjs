export function processStatus(r,t){
  if(r.maintenanceWindow)return t('Wartungsfenster: Kühlmittelumlauf steht','Maintenance window: circulation stopped');
  if(!r.running)return t('Kühlmittelumlauf steht','Coolant circulation stopped');
  if(r.cooling<r.duty)return t('Kühlleistung unter Bedarf','Cooling capacity below demand');
  return t('Modellierter Kühlbedarf gedeckt','Modelled cooling duty covered');
}
