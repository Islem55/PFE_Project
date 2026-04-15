// ── Déclaration ───────────────────────────────
export interface IncendieDeclarationDTO {
  latitude: number;
  longitude: number;

  admlvl1?: string;   // gouvernorat
  admlvl2?: string;   // délégation

  hrDet?: string;     
  dtDet?: string;    

  areaHa?: number;
  country?: string;
  mapSource?: string;
}


// ── GeoJSON ───────────────────────────────────
export interface IncendieGeoJSONDTO {
  type: string;

  geometry: {
    type: string;
    coordinates: number[]; // [longitude, latitude]
  };

  properties: {
    // ── Identité ─────────────────────────────
    id: number;

    // ── Coordonnées ──────────────────────────
    latitude: number;
    longitude: number;

    // ── Dates ───────────────────────────────
    initialDate?: string;
    finalDate?: string;
    updated?: string;

    // ── Infos générales ─────────────────────
    areaHa?: number;
    iso2?: string;
    iso3?: string;
    country?: string;

    // ── Administration ──────────────────────
    admlvl1?: string;
    admlvl2?: string;
    admlvl3?: string;
    admlvl5?: string;

    // ── Source ──────────────────────────────
    mapSource?: string;

    // ── Occupation du sol ───────────────────
    broadleave?: number;
    coniferous?: number;
    mixedFore?: number;
    sclerophil?: number;
    transition?: number;
    otherNatu?: number;
    agricultur?: number;
    artificial?: number;
    otherPerc?: number;
    natura2kP?: number;

    // ── Autres ──────────────────────────────
    areaCode?: string;
    euArea?: string;
  };
}