// Currency registry, two tiers (MONEY_RULES B1, C-1).
//
// Source: ISO 4217 List One (current currency & funds), published by SIX Financial Information
// as list-one.xml, header Pblshd="2026-09-17" (sha256 33139b43...c6a1b0ff), downloaded 2026-11-20.
// Included: every active code with a numeric minor unit. Excluded: fund codes (IsFund="true":
// BOV CHE CHW CLF COU MXV USN UYI UYW XAD) and codes with minor unit "N.A." (metals, XDR, XTS,
// XXX, bond units, XSU, XUA). 155 codes.
//
// Bump CURRENCY_REGISTRY_VERSION on any change; it is stored in the DB (B1). Stored rows keep
// their own iso_exponent/app_digits (C-1b), so a change here never re-renders old rows.
export const CURRENCY_REGISTRY_VERSION = 'iso4217-2026-09-17+app-1';
/** Integer form stored on every bill revision (bill_revision.registry_version). Bump with the string. */
export const CURRENCY_REGISTRY_REVISION = 1;

export type IsoExponent = 0 | 2 | 3;

export interface CurrencyMeta {
  readonly code: string;
  /** ISO 4217 minor unit. Every stored amount_minor uses it. */
  readonly isoExponent: IsoExponent;
  /** Fraction digits the app shows, accepts and splits in. */
  readonly appDigits: number;
  /** Allocation quantum in minor units = 10^(isoExponent - appDigits). */
  readonly quantum: number;
}

const ISO_BY_EXPONENT: Record<IsoExponent, string> = {
  0: 'BIF CLP DJF GNF ISK JPY KMF KRW PYG RWF UGX VND VUV XAF XOF XPF',
  2:
    'AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF ' +
    'CHF CNY COP CRC CUP CVE CZK DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GTQ GYD ' +
    'HKD HNL HTG HUF IDR ILS INR IRR JMD KES KGS KHR KPW KYD KZT LAK LBP LKR LRD LSL MAD MDL MGA ' +
    'MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD PAB PEN PGK PHP PKR PLN ' +
    'QAR RON RSD RUB SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TOP ' +
    'TRY TTD TWD TZS UAH USD UYU UZS VED VES WST XCD XCG YER ZAR ZMW ZWG',
  3: 'BHD IQD JOD KWD LYD OMR TND',
};

/** v1.0 app_digits override list (B1): IDR only. */
const APP_DIGITS_OVERRIDES: Readonly<Record<string, number>> = {IDR: 0};

const REGISTRY: ReadonlyMap<string, CurrencyMeta> = new Map(
  ([0, 2, 3] as const).flatMap(isoExponent =>
    ISO_BY_EXPONENT[isoExponent].split(' ').map(code => {
      const appDigits = APP_DIGITS_OVERRIDES[code] ?? isoExponent;
      const meta: CurrencyMeta = {
        code,
        isoExponent,
        appDigits,
        quantum: 10 ** (isoExponent - appDigits),
      };
      return [code, Object.freeze(meta)] as const;
    }),
  ),
);

export function getCurrency(code: string): CurrencyMeta | undefined {
  return REGISTRY.get(code);
}

export function listCurrencyCodes(): string[] {
  return [...REGISTRY.keys()].sort();
}

/** MONEY_RULES B1: the metadata stored with every money row, as it was when the row was saved. */
export interface MoneyMeta {
  readonly currency: string;
  readonly isoExponent: IsoExponent;
  readonly appDigits: number;
}

export function moneyMetaOf(c: CurrencyMeta): MoneyMeta {
  return {currency: c.code, isoExponent: c.isoExponent, appDigits: c.appDigits};
}
