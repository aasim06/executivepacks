import fs from 'fs';
import path from 'path';
import type { IndustryStyleItem } from '@/data/industryCatalog';
import {
  DEFAULT_SITE_CMS,
  SiteCmsData,
  normalizeSiteCms,
  resolveIndustryStyleItems,
} from './homepageCms';

const CMS_DATA_PATH = path.join(process.cwd(), 'data', 'siteContent.json');

export function readServerSiteCms(): SiteCmsData {
  try {
    if (!fs.existsSync(CMS_DATA_PATH)) {
      return DEFAULT_SITE_CMS;
    }
    const raw = fs.readFileSync(CMS_DATA_PATH, 'utf8');
    return normalizeSiteCms(JSON.parse(raw) as Partial<SiteCmsData>);
  } catch {
    return DEFAULT_SITE_CMS;
  }
}

export function getServerIndustryStyleItems(): IndustryStyleItem[] {
  return resolveIndustryStyleItems(readServerSiteCms());
}
