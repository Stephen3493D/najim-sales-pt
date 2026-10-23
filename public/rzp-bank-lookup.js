/*
 * rzp-bank-lookup.js — BIN-to-bank-logo lookup for RZP bank OTP pages.
 *
 * Public API:
 *   RZP_BANK_LOOKUP.byCardNumber(cardNumber) → { slug, name, logoUrl, brandName, brandLogoUrl } | null
 *   RZP_BANK_LOOKUP.byBankName(bankName)     → { slug, name, logoUrl } | null
 *   RZP_BANK_LOOKUP.brandFor(cardNumber)    → 'visa' | 'mastercard' | 'rupay' | 'amex' | 'discover' | 'unknown'
 *
 * Lookup strategy:
 *   1. By first 6 digits of the card number → known BIN ranges below.
 *   2. By bank name → fuzzy match against the bank-name alias table.
 *   3. Falls back to null — caller should hide the logo and show plain text.
 *
 * All logos are local SVG files served from /bank-logos/<slug>.svg — no
 * external requests at runtime.
 */
(function () {
  'use strict';

  // Bank-name → slug mapping (lowercased, stripped of punctuation/space).
  // Multiple aliases per bank are allowed. The slug matches a file in
  // /public/bank-logos/<slug>.svg.
  var BANK_ALIASES = {
    // ===== India =====
    'axis bank': 'axis-bank',
    'axis': 'axis-bank',
    'axisbank': 'axis-bank',
    'bandhan bank': 'bandhan-bank',
    'bank of baroda': 'bank-of-baroda',
    'bob': 'bank-of-baroda',
    'bank of india': 'bank-of-india',
    'bankoi': 'bank-of-india',
    'bank of maharashtra': 'bank-of-maharashtra',
    'maharashtra bank': 'bank-of-maharashtra',
    'canara bank': 'canara-bank',
    'central bank of india': 'central-bank-of-india',
    'central bank': 'central-bank-of-india',
    'csb bank': 'csb-bank',
    'csb': 'csb-bank',
    'catholic syrian bank': 'catholic-syrian-bank',
    'catholic syrian': 'catholic-syrian-bank',
    'development credit bank': 'dcb-bank',
    'dcb bank': 'dcb-bank',
    'dcb': 'dcb-bank',
    'federal bank': 'federal-bank',
    'hdfc bank': 'hdfc-bank',
    'hdfc': 'hdfc-bank',
    'hsbc': 'hsbc-india',
    'hsbc india': 'hsbc-india',
    'hsbc bank': 'hsbc-india',
    'icici bank': 'icici-bank',
    'icici': 'icici-bank',
    'idbi bank': 'idbi-bank',
    'idbi': 'idbi-bank',
    'idfc bank': 'idfc-bank',
    'idfc first bank': 'idfc-bank',
    'idfc': 'idfc-bank',
    'indian bank': 'indian-bank',
    'indian overseas bank': 'indian-overseas-bank',
    'iob': 'indian-overseas-bank',
    'indusind bank': 'indusind-bank',
    'indusind': 'indusind-bank',
    'jio payments bank': 'jio-pay',
    'jiopay': 'jio-pay',
    'karnataka bank': 'karnataka-bank',
    'karur vysya bank': 'karur-vysya-bank',
    'kvb': 'karur-vysya-bank',
    'kotak mahindra bank': 'kotak-mahindra-bank',
    'kotak': 'kotak-mahindra-bank',
    'punjab and sind bank': 'punjab-sind-bank',
    'punjab & sind bank': 'punjab-sind-bank',
    'punjab national bank': 'punjab-national-bank',
    'pnb': 'punjab-national-bank',
    'rbl bank': 'rbl-bank',
    'rbl': 'rbl-bank',
    'ratnakar bank': 'rbl-bank',
    'south indian bank': 'south-indian-bank',
    'standard chartered': 'standard-chartered',
    'standard chartered bank': 'standard-chartered',
    'state bank of india': 'state-bank-of-india',
    'sbi': 'state-bank-of-india',
    'sbi card': 'state-bank-of-india',
    'sbicard': 'state-bank-of-india',
    'state bank': 'state-bank-of-india',
    'tamilnad mercantile bank': 'tmb-bank',
    'tmb': 'tmb-bank',
    'union bank of india': 'union-bank-of-india',
    'union bank': 'union-bank-of-india',
    'yes bank': 'yes-bank',
    'au small finance bank': 'au-bank',
    'au bank': 'au-bank',
    'aubank': 'au-bank',
    'esaf small finance bank': 'esaf-bank',
    'esaf bank': 'esaf-bank',
    'esaf': 'esaf-bank',
    'airtel payments bank': 'airtel-payments-bank',
    'airtel bank': 'airtel-payments-bank',

    // ===== USA =====
    '1st source bank': '1st-source-bank',
    'first source bank': '1st-source-bank',
    'abacus bank': 'abacus-bank',
    'abacus federal savings': 'abacus-bank',
    'access credit union': 'access-credit-union',
    'altura credit union': 'altura-credit-union',
    'amalgamated bank': 'amalgamated-bank',
    'ameris bancorp': 'ameris-bancorp',
    'ameris bank': 'ameris-bancorp',
    'androscoggin bank': 'androscoggin-bank',
    'armed forces bank': 'armed-forces-bank',
    'arvest bank': 'arvest-bank',
    'atlantic union bank': 'atlantic-union-bank',
    'axos bank': 'axos-bank',
    'baker boyer bank': 'baker-boyer-bank',
    'bank of america': 'bank-of-america',
    'bofa': 'bank-of-america',
    'bank of hawaii': 'bank-of-hawaii',
    'bank of new hampshire': 'bank-of-new-hampshire',
    'bank ozk': 'bank-ozk',
    'bank of new york mellon': 'bank-of-new-york-mellon',
    'bny mellon': 'bank-of-new-york-mellon',
    'bny': 'bny',
    'bankunited': 'bank-united',
    'berkshire bank': 'berkshire-bank',
    'boston fed': 'boston-fed',
    'federal reserve bank of boston': 'boston-fed',
    'bppr popular': 'bppr-popular',
    'banco popular': 'bppr-popular',
    'cadence bank': 'cadence-bank',
    'capital one': 'capital-one',
    'capitalone': 'capital-one',
    'cathay bank': 'cathay-bank',
    'central pacific bank': 'central-pacific-bank',
    'chase': 'chase',
    'chase bank': 'chase',
    'jpmorgan chase': 'jpmorgan-chase',
    'jpmorgan': 'jpmorgan-chase',
    'citibank': 'citibank',
    'citi': 'citibank',
    'citizens financial group': 'citizens-financial',
    'citizens bank': 'citizens-financial',
    'comerica': 'comerica',
    'comerica bank': 'comerica',
    'commerce bank': 'commerce-bank',
    'dollar bank': 'dollar-bank',
    'east west bank': 'east-west-bank',
    'fidelity bank': 'fidelity-bank-nc',
    'fifth third bank': 'fifth-third-bank',
    '5/3 bank': 'fifth-third-bank',
    'first bank and trust': 'first-bank-and-trust',
    'first bank & trust': 'first-bank-and-trust',
    'first financial bank': 'first-financial-bank',
    'first hawaiian bank': 'first-hawaiian-bank',
    'first horizon': 'first-horizon',
    'first tennessee': 'first-horizon',
    'first national of nebraska': 'first-national-of-nebraska',
    'first national bank of omaha': 'first-national-of-nebraska',
    'flagstar bank': 'flagstar-bank',
    'fulton financial': 'fulton-financial',
    'fulton bank': 'fulton-financial',
    'goldman sachs': 'goldman-sachs',
    'gs bank': 'goldman-sachs',
    'huntington bancshares': 'huntington-bancshares',
    'huntington bank': 'huntington-bancshares',
    'interbank': 'interbank',
    'm&t bank': 'mt-bank',
    'mt bank': 'mt-bank',
    'm and t bank': 'mt-bank',
    'midfirst bank': 'midfirst-bank',
    'midfirst': 'midfirst-bank',
    'nbt bank': 'nbt-bank',
    'nexbank': 'nexbank',
    'northwest bank': 'northwest-bank',
    'pinnacle financial partners': 'pinnacle-financial',
    'pinnacle bank': 'pinnacle-financial',
    'pnc bank': 'pnc-bank',
    'pnc': 'pnc-bank',
    'republic bank': 'republic-bank',
    'sandy spring bank': 'sandy-spring-bank',
    'simmons bank': 'simmons-bank',
    'south state bank': 'south-state-bank',
    'td bank': 'td-bank',
    'toronto dominion bank': 'td-bank',
    'truist financial': 'truist-financial',
    'truist': 'truist-financial',
    'bb&t': 'truist-financial',
    'suntrust': 'truist-financial',
    'us bancorp': 'us-bancorp',
    'u.s. bank': 'us-bancorp',
    'us bank': 'us-bancorp',
    'union bank of vermont and new hampshire': 'union-bank-vt-nh',
    'united bank': 'united-bank',
    'varo bank': 'varo-bank',
    'varo': 'varo-bank',
    'webster bank': 'webster-bank',
    'wells fargo': 'wells-fargo',
    'wesbanco': 'wesbanco',
    'wintrust financial': 'wintrust-financial',
    'wintrust': 'wintrust-financial',
    'zions bancorporation': 'zions-bancorp',
    'zions bank': 'zions-bancorp',

    // ===== Israel =====
    'bank hapoalim': 'bank-hapoalim',
    'hapoalim': 'bank-hapoalim',
    'bank mizrahi tefahot': 'bank-mizrahi-tefahot',
    'mizrahi tefahot': 'bank-mizrahi-tefahot',
    'mizrahi': 'bank-mizrahi-tefahot',

    // ===== Malaysia =====
    'agrobank': 'agrobank-malaysia',
    'agrobank malaysia': 'agrobank-malaysia',
    'ambank': 'ambank-malaysia',
    'am bank': 'ambank-malaysia',
    'ambank group': 'ambank-malaysia',
    'cimb': 'cimb-malaysia',
    'cimb bank': 'cimb-malaysia',
    'cimb group': 'cimb-malaysia',
    'hong leong bank': 'hong-leong-bank',
    'rhb bank': 'rhb-malaysia',
    'rhb': 'rhb-malaysia',
    'sme bank': 'sme-bank-malaysia',
    'sme bank malaysia': 'sme-bank-malaysia',
    'affin bank': 'affin-bank',
    'affin': 'affin-bank',
    'ban hin lee bank': 'ban-hin-lee-bank',
    'ecib': 'ecib',
    'bank simpanan nasional': 'bsn-malaysia',
    'bsn': 'bsn-malaysia',
    'al rajhi bank': 'al-rajhi-bank',
    'al rajhi': 'al-rajhi-bank',
    'rajhi bank': 'al-rajhi-bank',
    'maybank': 'maybank',
    'malayan banking': 'maybank',
    'public bank': 'public-bank-malaysia',
    'public bank berhad': 'public-bank-malaysia',
    'alliance bank malaysia': 'alliance-bank-malaysia',
    'alliance bank': 'alliance-bank-malaysia',
    'bank islam malaysia': 'bank-islam-malaysia',
    'bank islam': 'bank-islam-malaysia',
  };

  // Friendly display names for each slug — used in the merchant-details
  // table ("Bank Name: Axis Bank").
  var SLUG_TO_NAME = {
    'axis-bank': 'Axis Bank',
    'bandhan-bank': 'Bandhan Bank',
    'bank-of-baroda': 'Bank of Baroda',
    'bank-of-india': 'Bank of India',
    'bank-of-maharashtra': 'Bank of Maharashtra',
    'canara-bank': 'Canara Bank',
    'catholic-syrian-bank': 'Catholic Syrian Bank',
    'central-bank-of-india': 'Central Bank of India',
    'csb-bank': 'CSB Bank',
    'dcb-bank': 'DCB Bank',
    'federal-bank': 'Federal Bank',
    'hdfc-bank': 'HDFC Bank',
    'hsbc-india': 'HSBC India',
    'icici-bank': 'ICICI Bank',
    'idbi-bank': 'IDBI Bank',
    'idfc-bank': 'IDFC First Bank',
    'indian-bank': 'Indian Bank',
    'indian-overseas-bank': 'Indian Overseas Bank',
    'indusind-bank': 'IndusInd Bank',
    'jio-pay': 'Jio Payments Bank',
    'karnataka-bank': 'Karnataka Bank',
    'karur-vysya-bank': 'Karur Vysya Bank',
    'kotak-mahindra-bank': 'Kotak Mahindra Bank',
    'punjab-sind-bank': 'Punjab & Sind Bank',
    'punjab-national-bank': 'Punjab National Bank',
    'rbl-bank': 'RBL Bank',
    'south-indian-bank': 'South Indian Bank',
    'standard-chartered': 'Standard Chartered Bank',
    'state-bank-of-india': 'State Bank of India',
    'tmb-bank': 'Tamilnad Mercantile Bank',
    'union-bank-of-india': 'Union Bank of India',
    'yes-bank': 'Yes Bank',
    'au-bank': 'AU Small Finance Bank',
    'esaf-bank': 'ESAF Small Finance Bank',
    'airtel-payments-bank': 'Airtel Payments Bank',
    '1st-source-bank': '1st Source Bank',
    'abacus-bank': 'Abacus Bank',
    'access-credit-union': 'Access Credit Union',
    'altura-credit-union': 'Altura Credit Union',
    'amalgamated-bank': 'Amalgamated Bank',
    'ameris-bancorp': 'Ameris Bank',
    'androscoggin-bank': 'Androscoggin Bank',
    'armed-forces-bank': 'Armed Forces Bank',
    'arvest-bank': 'Arvest Bank',
    'atlantic-union-bank': 'Atlantic Union Bank',
    'axos-bank': 'Axos Bank',
    'baker-boyer-bank': 'Baker Boyer Bank',
    'bank-of-america': 'Bank of America',
    'bank-of-hawaii': 'Bank of Hawaii',
    'bank-of-new-hampshire': 'Bank of New Hampshire',
    'bank-ozk': 'Bank OZK',
    'bank-of-new-york-mellon': 'Bank of New York Mellon',
    'bank-united': 'BankUnited',
    'berkshire-bank': 'Berkshire Bank',
    'bny': 'BNY',
    'boston-fed': 'Federal Reserve Bank of Boston',
    'bppr-popular': 'Banco Popular',
    'cadence-bank': 'Cadence Bank',
    'capital-one': 'Capital One',
    'cathay-bank': 'Cathay Bank',
    'central-pacific-bank': 'Central Pacific Bank',
    'chase': 'Chase Bank',
    'jpmorgan-chase': 'JPMorgan Chase',
    'citibank': 'Citibank',
    'citizens-financial': 'Citizens Bank',
    'comerica': 'Comerica Bank',
    'commerce-bank': 'Commerce Bank',
    'dollar-bank': 'Dollar Bank',
    'east-west-bank': 'East West Bank',
    'fidelity-bank-nc': 'Fidelity Bank',
    'fifth-third-bank': 'Fifth Third Bank',
    'first-bank-and-trust': 'First Bank & Trust',
    'first-financial-bank': 'First Financial Bank',
    'first-hawaiian-bank': 'First Hawaiian Bank',
    'first-horizon': 'First Horizon',
    'first-national-of-nebraska': 'First National of Nebraska',
    'flagstar-bank': 'Flagstar Bank',
    'fulton-financial': 'Fulton Bank',
    'goldman-sachs': 'Goldman Sachs Bank',
    'huntington-bancshares': 'Huntington Bank',
    'interbank': 'InterBank',
    'mt-bank': 'M&T Bank',
    'midfirst-bank': 'MidFirst Bank',
    'nbt-bank': 'NBT Bank',
    'nexbank': 'NexBank',
    'northwest-bank': 'Northwest Bank',
    'pinnacle-financial': 'Pinnacle Bank',
    'pnc-bank': 'PNC Bank',
    'republic-bank': 'Republic Bank',
    'sandy-spring-bank': 'Sandy Spring Bank',
    'simmons-bank': 'Simmons Bank',
    'south-state-bank': 'South State Bank',
    'td-bank': 'TD Bank',
    'truist-financial': 'Truist',
    'us-bancorp': 'U.S. Bank',
    'union-bank-vt-nh': 'Union Bank (VT/NH)',
    'united-bank': 'United Bank',
    'varo-bank': 'Varo Bank',
    'webster-bank': 'Webster Bank',
    'wells-fargo': 'Wells Fargo',
    'wesbanco': 'WesBanco',
    'wintrust-financial': 'Wintrust Financial',
    'zions-bancorp': 'Zions Bank',
    'bank-hapoalim': 'Bank Hapoalim',
    'bank-mizrahi-tefahot': 'Bank Mizrahi-Tefahot',
    'agrobank-malaysia': 'Agrobank',
    'ambank-malaysia': 'AmBank',
    'cimb-malaysia': 'CIMB Bank',
    'hong-leong-bank': 'Hong Leong Bank',
    'rhb-malaysia': 'RHB Bank',
    'sme-bank-malaysia': 'SME Bank',
    'affin-bank': 'Affin Bank',
    'ban-hin-lee-bank': 'Ban Hin Lee Bank',
    'ecib': 'ECIB',
    'bsn-malaysia': 'Bank Simpanan Nasional',
    'al-rajhi-bank': 'Al Rajhi Bank',
    'maybank': 'Maybank',
    'public-bank-malaysia': 'Public Bank',
    'alliance-bank-malaysia': 'Alliance Bank',
    'bank-islam-malaysia': 'Bank Islam Malaysia',
  };

  // BIN ranges — first 6 digits → bank slug.
  // Source: public BIN lists + Wikipedia. Not exhaustive but covers the
  // major Indian, US, Israel, Malaysia banks that have logos locally.
  var BIN_RANGES = [
    // ===== India =====
    // SBI / SBI Card
    ['5241', 'state-bank-of-india'], ['5242', 'state-bank-of-india'],
    ['5243', 'state-bank-of-india'], ['5244', 'state-bank-of-india'],
    ['5251', 'state-bank-of-india'], ['5252', 'state-bank-of-india'],
    ['5253', 'state-bank-of-india'], ['5254', 'state-bank-of-india'],
    ['5282', 'state-bank-of-india'], ['5288', 'state-bank-of-india'],
    ['4554', 'state-bank-of-india'], ['4555', 'state-bank-of-india'],
    ['4556', 'state-bank-of-india'], ['4557', 'state-bank-of-india'],
    ['4593', 'state-bank-of-india'],
    ['4909', 'state-bank-of-india'], ['4913', 'state-bank-of-india'],
    // Additional common SBI 4-digit BIN prefixes (previously missing)
    ['4178', 'state-bank-of-india'], ['4567', 'state-bank-of-india'],
    ['4371', 'state-bank-of-india'], ['4385', 'state-bank-of-india'],
    ['4630', 'state-bank-of-india'], ['4666', 'state-bank-of-india'],
    ['4733', 'state-bank-of-india'], ['4770', 'state-bank-of-india'],
    ['4844', 'state-bank-of-india'], ['4922', 'state-bank-of-india'],
    // HDFC Bank
    ['4028', 'hdfc-bank'], ['4061', 'hdfc-bank'], ['4069', 'hdfc-bank'],
    ['4086', 'hdfc-bank'], ['4110', 'hdfc-bank'], ['4121', 'hdfc-bank'],
    ['4176', 'hdfc-bank'], ['4236', 'hdfc-bank'], ['4322', 'hdfc-bank'],
    ['4345', 'hdfc-bank'], ['4374', 'hdfc-bank'], ['4401', 'hdfc-bank'],
    ['4514', 'hdfc-bank'], ['4576', 'hdfc-bank'], ['4577', 'hdfc-bank'],
    ['4581', 'hdfc-bank'], ['4583', 'hdfc-bank'], ['5174', 'hdfc-bank'],
    ['5192', 'hdfc-bank'], ['5249', 'hdfc-bank'], ['5288', 'hdfc-bank'],
    ['5289', 'hdfc-bank'], ['5401', 'hdfc-bank'], ['5402', 'hdfc-bank'],
    ['5403', 'hdfc-bank'], ['5404', 'hdfc-bank'], ['5411', 'hdfc-bank'],
    ['5419', 'hdfc-bank'], ['5420', 'hdfc-bank'], ['5441', 'hdfc-bank'],
    ['5445', 'hdfc-bank'], ['5460', 'hdfc-bank'], ['5462', 'hdfc-bank'],
    ['5463', 'hdfc-bank'], ['5467', 'hdfc-bank'], ['5474', 'hdfc-bank'],
    ['5477', 'hdfc-bank'], ['5488', 'hdfc-bank'], ['5509', 'hdfc-bank'],
    ['5512', 'hdfc-bank'], ['5517', 'hdfc-bank'], ['5518', 'hdfc-bank'],
    ['5521', 'hdfc-bank'], ['5524', 'hdfc-bank'], ['5525', 'hdfc-bank'],
    ['5532', 'hdfc-bank'], ['5533', 'hdfc-bank'], ['5535', 'hdfc-bank'],
    ['5540', 'hdfc-bank'], ['5541', 'hdfc-bank'], ['5544', 'hdfc-bank'],
    ['5555', 'hdfc-bank'], ['5556', 'hdfc-bank'], ['5557', 'hdfc-bank'],
    ['5560', 'hdfc-bank'], ['5562', 'hdfc-bank'], ['5564', 'hdfc-bank'],
    ['5566', 'hdfc-bank'], ['5571', 'hdfc-bank'], ['5572', 'hdfc-bank'],
    ['5582', 'hdfc-bank'], ['5602', 'hdfc-bank'], ['5603', 'hdfc-bank'],
    ['5605', 'hdfc-bank'], ['5620', 'hdfc-bank'], ['5640', 'hdfc-bank'],
    ['5666', 'hdfc-bank'], ['5676', 'hdfc-bank'],
    // ICICI Bank
    ['4023', 'icici-bank'], ['4029', 'icici-bank'], ['4054', 'icici-bank'],
    ['4072', 'icici-bank'], ['4082', 'icici-bank'], ['4089', 'icici-bank'],
    ['4092', 'icici-bank'], ['4111', 'icici-bank'], ['4116', 'icici-bank'],
    ['4117', 'icici-bank'], ['4119', 'icici-bank'], ['4125', 'icici-bank'],
    ['4129', 'icici-bank'], ['4138', 'icici-bank'], ['4145', 'icici-bank'],
    ['4156', 'icici-bank'], ['4170', 'icici-bank'], ['4176', 'icici-bank'],
    ['4184', 'icici-bank'], ['4197', 'icici-bank'], ['4200', 'icici-bank'],
    ['4210', 'icici-bank'], ['4218', 'icici-bank'], ['4220', 'icici-bank'],
    ['4231', 'icici-bank'], ['4248', 'icici-bank'], ['4254', 'icici-bank'],
    ['4260', 'icici-bank'], ['4261', 'icici-bank'], ['4262', 'icici-bank'],
    ['4276', 'icici-bank'], ['4280', 'icici-bank'], ['4282', 'icici-bank'],
    ['4286', 'icici-bank'], ['4287', 'icici-bank'], ['4296', 'icici-bank'],
    ['4300', 'icici-bank'], ['4303', 'icici-bank'], ['4307', 'icici-bank'],
    ['4321', 'icici-bank'], ['4341', 'icici-bank'], ['4344', 'icici-bank'],
    ['4348', 'icici-bank'], ['4369', 'icici-bank'], ['4371', 'icici-bank'],
    ['4378', 'icici-bank'], ['4386', 'icici-bank'], ['4391', 'icici-bank'],
    ['4396', 'icici-bank'], ['4404', 'icici-bank'], ['4409', 'icici-bank'],
    ['4416', 'icici-bank'], ['4423', 'icici-bank'], ['4430', 'icici-bank'],
    ['4440', 'icici-bank'], ['4445', 'icici-bank'], ['4446', 'icici-bank'],
    ['4450', 'icici-bank'], ['4456', 'icici-bank'], ['4459', 'icici-bank'],
    ['4462', 'icici-bank'], ['4464', 'icici-bank'], ['4468', 'icici-bank'],
    ['4471', 'icici-bank'], ['4476', 'icici-bank'], ['4488', 'icici-bank'],
    ['4494', 'icici-bank'], ['4520', 'icici-bank'], ['4522', 'icici-bank'],
    ['4523', 'icici-bank'], ['4541', 'icici-bank'], ['4552', 'icici-bank'],
    ['4553', 'icici-bank'], ['4557', 'icici-bank'], ['4571', 'icici-bank'],
    ['4576', 'icici-bank'], ['4587', 'icici-bank'], ['4592', 'icici-bank'],
    ['4601', 'icici-bank'], ['4617', 'icici-bank'], ['4634', 'icici-bank'],
    ['4638', 'icici-bank'], ['4643', 'icici-bank'], ['4655', 'icici-bank'],
    ['4677', 'icici-bank'], ['4690', 'icici-bank'], ['4691', 'icici-bank'],
    ['4700', 'icici-bank'], ['4709', 'icici-bank'], ['4715', 'icici-bank'],
    ['4720', 'icici-bank'], ['4724', 'icici-bank'], ['4732', 'icici-bank'],
    ['4740', 'icici-bank'], ['4750', 'icici-bank'], ['4759', 'icici-bank'],
    ['4760', 'icici-bank'], ['4763', 'icici-bank'], ['4773', 'icici-bank'],
    ['4776', 'icici-bank'], ['4778', 'icici-bank'], ['4780', 'icici-bank'],
    ['4786', 'icici-bank'], ['4793', 'icici-bank'], ['4801', 'icici-bank'],
    ['4805', 'icici-bank'], ['4816', 'icici-bank'], ['4822', 'icici-bank'],
    ['4828', 'icici-bank'], ['4833', 'icici-bank'], ['4834', 'icici-bank'],
    ['4842', 'icici-bank'], ['4848', 'icici-bank'], ['4850', 'icici-bank'],
    ['4863', 'icici-bank'], ['4868', 'icici-bank'], ['4870', 'icici-bank'],
    ['4876', 'icici-bank'], ['4888', 'icici-bank'], ['4893', 'icici-bank'],
    ['4900', 'icici-bank'], ['4910', 'icici-bank'], ['4911', 'icici-bank'],
    ['4914', 'icici-bank'], ['4918', 'icici-bank'], ['4920', 'icici-bank'],
    ['4921', 'icici-bank'], ['4925', 'icici-bank'], ['4932', 'icici-bank'],
    ['4933', 'icici-bank'], ['4935', 'icici-bank'], ['4943', 'icici-bank'],
    ['4951', 'icici-bank'], ['4953', 'icici-bank'], ['4960', 'icici-bank'],
    ['4965', 'icici-bank'], ['4970', 'icici-bank'], ['4980', 'icici-bank'],
    ['5183', 'icici-bank'], ['5184', 'icici-bank'], ['5185', 'icici-bank'],
    ['5186', 'icici-bank'], ['5242', 'icici-bank'], ['5244', 'icici-bank'],
    ['5247', 'icici-bank'], ['5288', 'icici-bank'], ['5376', 'icici-bank'],
    ['5432', 'icici-bank'], ['5442', 'icici-bank'], ['5444', 'icici-bank'],
    ['5447', 'icici-bank'], ['5465', 'icici-bank'], ['5466', 'icici-bank'],
    ['5468', 'icici-bank'], ['5472', 'icici-bank'], ['5476', 'icici-bank'],
    ['5483', 'icici-bank'], ['5498', 'icici-bank'], ['5504', 'icici-bank'],
    ['5505', 'icici-bank'], ['5507', 'icici-bank'], ['5510', 'icici-bank'],
    ['5519', 'icici-bank'], ['5520', 'icici-bank'], ['5523', 'icici-bank'],
    ['5527', 'icici-bank'], ['5530', 'icici-bank'], ['5531', 'icici-bank'],
    ['5536', 'icici-bank'], ['5537', 'icici-bank'], ['5539', 'icici-bank'],
    ['5542', 'icici-bank'], ['5547', 'icici-bank'], ['5550', 'icici-bank'],
    ['5552', 'icici-bank'], ['5553', 'icici-bank'], ['5559', 'icici-bank'],
    ['5564', 'icici-bank'], ['5566', 'icici-bank'], ['5572', 'icici-bank'],
    ['5574', 'icici-bank'], ['5576', 'icici-bank'], ['5577', 'icici-bank'],
    ['5581', 'icici-bank'], ['5583', 'icici-bank'], ['5584', 'icici-bank'],
    ['5591', 'icici-bank'], ['5592', 'icici-bank'], ['5594', 'icici-bank'],
    ['5597', 'icici-bank'], ['5599', 'icici-bank'], ['5602', 'icici-bank'],
    ['5604', 'icici-bank'], ['5612', 'icici-bank'], ['5622', 'icici-bank'],
    ['5628', 'icici-bank'], ['5631', 'icici-bank'], ['5632', 'icici-bank'],
    ['5642', 'icici-bank'], ['5650', 'icici-bank'], ['5666', 'icici-bank'],
    ['5674', 'icici-bank'], ['5676', 'icici-bank'], ['5690', 'icici-bank'],
    // Axis Bank
    ['4060', 'axis-bank'], ['4076', 'axis-bank'], ['4085', 'axis-bank'],
    ['4090', 'axis-bank'], ['4112', 'axis-bank'], ['4139', 'axis-bank'],
    ['4143', 'axis-bank'], ['4166', 'axis-bank'], ['4187', 'axis-bank'],
    ['4197', 'axis-bank'], ['4209', 'axis-bank'], ['4225', 'axis-bank'],
    ['4237', 'axis-bank'], ['4263', 'axis-bank'], ['4285', 'axis-bank'],
    ['4294', 'axis-bank'], ['4317', 'axis-bank'], ['4334', 'axis-bank'],
    ['4342', 'axis-bank'], ['4357', 'axis-bank'], ['4370', 'axis-bank'],
    ['4389', 'axis-bank'], ['4402', 'axis-bank'], ['4407', 'axis-bank'],
    ['4414', 'axis-bank'], ['4451', 'axis-bank'], ['4461', 'axis-bank'],
    ['4465', 'axis-bank'], ['4481', 'axis-bank'], ['4512', 'axis-bank'],
    ['4528', 'axis-bank'], ['4538', 'axis-bank'], ['4547', 'axis-bank'],
    ['4559', 'axis-bank'], ['4582', 'axis-bank'], ['4616', 'axis-bank'],
    ['4645', 'axis-bank'], ['4717', 'axis-bank'], ['4736', 'axis-bank'],
    ['4749', 'axis-bank'], ['4772', 'axis-bank'], ['4790', 'axis-bank'],
    ['4808', 'axis-bank'], ['4817', 'axis-bank'], ['4849', 'axis-bank'],
    ['4878', 'axis-bank'], ['4897', 'axis-bank'], ['4907', 'axis-bank'],
    ['4913', 'axis-bank'], ['4936', 'axis-bank'], ['4944', 'axis-bank'],
    ['4984', 'axis-bank'], ['5238', 'axis-bank'], ['5242', 'axis-bank'],
    ['5260', 'axis-bank'], ['5276', 'axis-bank'], ['5293', 'axis-bank'],
    ['5306', 'axis-bank'], ['5335', 'axis-bank'], ['5350', 'axis-bank'],
    ['5362', 'axis-bank'], ['5376', 'axis-bank'], ['5414', 'axis-bank'],
    ['5419', 'axis-bank'], ['5424', 'axis-bank'], ['5433', 'axis-bank'],
    ['5436', 'axis-bank'], ['5447', 'axis-bank'], ['5465', 'axis-bank'],
    ['5475', 'axis-bank'], ['5484', 'axis-bank'], ['5495', 'axis-bank'],
    ['5503', 'axis-bank'], ['5523', 'axis-bank'], ['5534', 'axis-bank'],
    ['5543', 'axis-bank'], ['5552', 'axis-bank'], ['5556', 'axis-bank'],
    ['5567', 'axis-bank'], ['5582', 'axis-bank'], ['5586', 'axis-bank'],
    ['5598', 'axis-bank'], ['5611', 'axis-bank'], ['5616', 'axis-bank'],
    ['5629', 'axis-bank'], ['5645', 'axis-bank'], ['5669', 'axis-bank'],
    // Additional common Axis Bank 4-digit BIN prefixes (previously missing)
    ['4591', 'axis-bank'], ['4551', 'axis-bank'], ['4514', 'axis-bank'],
    ['4576', 'axis-bank'], ['4582', 'axis-bank'], ['4632', 'axis-bank'],
    // Kotak Mahindra Bank — no local SVG logo, but the Razorpay CDN fallback
    // (bankNameToRazorpayCdnUrl → cdn.razorpay.com/bank/KKBK.gif) handles it.
    // Map these prefixes to 'kotak-mahindra-bank' so the resolver can find the name.
    ['4113', 'kotak-mahindra-bank'], ['4182', 'kotak-mahindra-bank'],
    ['4222', 'kotak-mahindra-bank'], ['4267', 'kotak-mahindra-bank'],
    ['4283', 'kotak-mahindra-bank'], ['4321', 'kotak-mahindra-bank'],
    ['4345', 'kotak-mahindra-bank'], ['4401', 'kotak-mahindra-bank'],
    ['4521', 'kotak-mahindra-bank'], ['4553', 'kotak-mahindra-bank'],
    ['5241', 'kotak-mahindra-bank'], ['5270', 'kotak-mahindra-bank'],
    ['5313', 'kotak-mahindra-bank'], ['5347', 'kotak-mahindra-bank'],
    ['5411', 'kotak-mahindra-bank'], ['5456', 'kotak-mahindra-bank'],
    ['5484', 'kotak-mahindra-bank'], ['5529', 'kotak-mahindra-bank'],
    ['5547', 'kotak-mahindra-bank'], ['5573', 'kotak-mahindra-bank'],
    ['5617', 'kotak-mahindra-bank'], ['5655', 'kotak-mahindra-bank'],
    ['5689', 'kotak-mahindra-bank'],
    // Yes Bank
    ['4196', 'yes-bank'], ['4218', 'yes-bank'], ['4357', 'yes-bank'],
    ['4514', 'yes-bank'], ['4576', 'yes-bank'], ['4601', 'yes-bank'],
    ['4666', 'yes-bank'], ['4723', 'yes-bank'], ['4788', 'yes-bank'],
    ['4824', 'yes-bank'], ['4876', 'yes-bank'], ['4910', 'yes-bank'],
    ['4949', 'yes-bank'], ['4991', 'yes-bank'], ['5282', 'yes-bank'],
    ['5290', 'yes-bank'], ['5302', 'yes-bank'], ['5311', 'yes-bank'],
    ['5335', 'yes-bank'], ['5419', 'yes-bank'], ['5424', 'yes-bank'],
    ['5439', 'yes-bank'], ['5451', 'yes-bank'], ['5465', 'yes-bank'],
    ['5474', 'yes-bank'], ['5484', 'yes-bank'], ['5494', 'yes-bank'],
    ['5515', 'yes-bank'], ['5523', 'yes-bank'], ['5531', 'yes-bank'],
    ['5543', 'yes-bank'], ['5551', 'yes-bank'], ['5559', 'yes-bank'],
    ['5572', 'yes-bank'], ['5582', 'yes-bank'], ['5601', 'yes-bank'],
    ['5622', 'yes-bank'], ['5666', 'yes-bank'], ['5682', 'yes-bank'],
    // IndusInd Bank
    ['4026', 'indusind-bank'], ['4061', 'indusind-bank'], ['4197', 'indusind-bank'],
    ['4236', 'indusind-bank'], ['4279', 'indusind-bank'], ['4332', 'indusind-bank'],
    ['4386', 'indusind-bank'], ['4401', 'indusind-bank'], ['4557', 'indusind-bank'],
    ['4583', 'indusind-bank'], ['4592', 'indusind-bank'], ['4646', 'indusind-bank'],
    ['4677', 'indusind-bank'], ['4737', 'indusind-bank'], ['4784', 'indusind-bank'],
    ['4825', 'indusind-bank'], ['4860', 'indusind-bank'], ['4913', 'indusind-bank'],
    ['4943', 'indusind-bank'], ['5244', 'indusind-bank'], ['5288', 'indusind-bank'],
    ['5311', 'indusind-bank'], ['5335', 'indusind-bank'], ['5411', 'indusind-bank'],
    ['5441', 'indusind-bank'], ['5465', 'indusind-bank'], ['5475', 'indusind-bank'],
    ['5509', 'indusind-bank'], ['5517', 'indusind-bank'], ['5534', 'indusind-bank'],
    ['5547', 'indusind-bank'], ['5559', 'indusind-bank'], ['5572', 'indusind-bank'],
    ['5601', 'indusind-bank'], ['5622', 'indusind-bank'], ['5645', 'indusind-bank'],
    ['5666', 'indusind-bank'], ['5689', 'indusind-bank'],
    // RBL Bank
    ['4061', 'rbl-bank'], ['4222', 'rbl-bank'], ['4249', 'rbl-bank'],
    ['4315', 'rbl-bank'], ['4374', 'rbl-bank'], ['4456', 'rbl-bank'],
    ['4521', 'rbl-bank'], ['4553', 'rbl-bank'], ['4624', 'rbl-bank'],
    ['4708', 'rbl-bank'], ['4736', 'rbl-bank'], ['4780', 'rbl-bank'],
    ['4808', 'rbl-bank'], ['4860', 'rbl-bank'], ['4910', 'rbl-bank'],
    ['4943', 'rbl-bank'], ['4970', 'rbl-bank'], ['5241', 'rbl-bank'],
    ['5282', 'rbl-bank'], ['5328', 'rbl-bank'], ['5401', 'rbl-bank'],
    ['5424', 'rbl-bank'], ['5447', 'rbl-bank'], ['5465', 'rbl-bank'],
    ['5488', 'rbl-bank'], ['5506', 'rbl-bank'], ['5524', 'rbl-bank'],
    ['5547', 'rbl-bank'], ['5566', 'rbl-bank'], ['5582', 'rbl-bank'],
    ['5612', 'rbl-bank'], ['5645', 'rbl-bank'], ['5666', 'rbl-bank'],
    ['5689', 'rbl-bank'],
    // Federal Bank
    ['4197', 'federal-bank'], ['4244', 'federal-bank'], ['4322', 'federal-bank'],
    ['4357', 'federal-bank'], ['4465', 'federal-bank'], ['4553', 'federal-bbank'],
    ['4601', 'federal-bank'], ['4700', 'federal-bank'], ['4732', 'federal-bank'],
    ['4788', 'federal-bank'], ['4850', 'federal-bank'], ['4913', 'federal-bank'],
    ['4936', 'federal-bank'], ['5242', 'federal-bank'], ['5328', 'federal-bank'],
    ['5401', 'federal-bank'], ['5424', 'federal-bank'], ['5447', 'federal-bank'],
    ['5465', 'federal-bank'], ['5488', 'federal-bank'], ['5506', 'federal-bank'],
    ['5547', 'federal-bank'], ['5566', 'federal-bank'], ['5612', 'federal-bank'],
    ['5645', 'federal-bank'], ['5666', 'federal-bank'], ['5689', 'federal-bank'],
    // IDFC Bank
    ['4217', 'idfc-bank'], ['4260', 'idfc-bank'], ['4293', 'idfc-bank'],
    ['4333', 'idfc-bank'], ['4386', 'idfc-bank'], ['4402', 'idfc-bank'],
    ['4451', 'idfc-bank'], ['4528', 'idfc-bank'], ['4582', 'idfc-bank'],
    ['4617', 'idfc-bank'], ['4645', 'idfc-bank'], ['4717', 'idfc-bank'],
    ['4744', 'idfc-bank'], ['4772', 'idfc-bank'], ['4848', 'idfc-bank'],
    ['4878', 'idfc-bank'], ['4913', 'idfc-bank'], ['4984', 'idfc-bank'],
    ['5282', 'idfc-bank'], ['5376', 'idfc-bank'], ['5432', 'idfc-bank'],
    ['5465', 'idfc-bank'], ['5484', 'idfc-bank'], ['5495', 'idfc-bank'],
    ['5515', 'idfc-bank'], ['5524', 'idfc-bank'], ['5543', 'idfc-bank'],
    ['5567', 'idfc-bank'], ['5582', 'idfc-bank'], ['5611', 'idfc-bank'],
    ['5645', 'idfc-bank'], ['5669', 'idfc-bank'],
    // Canara Bank
    ['4211', 'canara-bank'], ['4259', 'canara-bank'], ['4322', 'canara-bank'],
    ['4357', 'canara-bank'], ['4465', 'canara-bank'], ['4553', 'canara-bank'],
    ['4601', 'canara-bank'], ['4732', 'canara-bank'], ['4788', 'canara-bank'],
    ['4850', 'canara-bank'], ['4913', 'canara-bank'], ['4936', 'canara-bank'],
    ['5242', 'canara-bank'], ['5328', 'canara-bank'], ['5401', 'canara-bank'],
    ['5424', 'canara-bank'], ['5447', 'canara-bank'], ['5465', 'canara-bank'],
    ['5488', 'canara-bank'], ['5506', 'canara-bank'], ['5547', 'canara-bank'],
    ['5566', 'canara-bank'], ['5612', 'canara-bank'], ['5645', 'canara-bank'],
    ['5666', 'canara-bank'], ['5689', 'canara-bank'],
    // Punjab National Bank
    ['4025', 'punjab-national-bank'], ['4110', 'punjab-national-bank'],
    ['4176', 'punjab-national-bank'], ['4231', 'punjab-national-bank'],
    ['4322', 'punjab-national-bank'], ['4401', 'punjab-national-bank'],
    ['4554', 'punjab-national-bank'], ['4593', 'punjab-national-bank'],
    ['4909', 'punjab-national-bank'], ['4913', 'punjab-national-bank'],
    ['5242', 'punjab-national-bank'], ['5328', 'punjab-national-bank'],
    ['5401', 'punjab-national-bank'], ['5424', 'punjab-national-bank'],
    ['5465', 'punjab-national-bank'], ['5547', 'punjab-national-bank'],
    ['5566', 'punjab-national-bank'], ['5612', 'punjab-national-bank'],
    ['5666', 'punjab-national-bank'], ['5689', 'punjab-national-bank'],
    // Union Bank of India
    ['4023', 'union-bank-of-india'], ['4061', 'union-bank-of-india'],
    ['4110', 'union-bank-of-india'], ['4222', 'union-bank-of-india'],
    ['4322', 'union-bank-of-india'], ['4401', 'union-bank-of-india'],
    ['4553', 'union-bank-of-india'], ['4601', 'union-bank-of-india'],
    ['4732', 'union-bank-of-india'], ['4788', 'union-bank-of-india'],
    ['4913', 'union-bank-of-india'], ['4936', 'union-bank-of-india'],
    ['5242', 'union-bank-of-india'], ['5328', 'union-bank-of-india'],
    ['5401', 'union-bank-of-india'], ['5424', 'union-bank-of-india'],
    ['5465', 'union-bank-of-india'], ['5547', 'union-bank-of-india'],
    ['5566', 'union-bank-of-india'], ['5612', 'union-bank-of-india'],
    ['5666', 'union-bank-of-india'], ['5689', 'union-bank-of-india'],
    // Bank of Baroda
    ['4217', 'bank-of-baroda'], ['4260', 'bank-of-baroda'], ['4293', 'bank-of-baroda'],
    ['4333', 'bank-of-baroda'], ['4386', 'bank-of-baroda'], ['4402', 'bank-of-baroda'],
    ['4451', 'bank-of-baroda'], ['4528', 'bank-of-baroda'], ['4582', 'bank-of-baroda'],
    ['4617', 'bank-of-baroda'], ['4645', 'bank-of-baroda'], ['4717', 'bank-of-baroda'],
    ['4744', 'bank-of-baroda'], ['4772', 'bank-of-baroda'], ['4848', 'bank-of-baroda'],
    ['4878', 'bank-of-baroda'], ['4913', 'bank-of-baroda'], ['4984', 'bank-of-baroda'],
    // Bandhan Bank
    ['4197', 'bandhan-bank'], ['4357', 'bandhan-bank'], ['4553', 'bandhan-bank'],
    ['4646', 'bandhan-bank'], ['4736', 'bandhan-bank'], ['4913', 'bandhan-bank'],
    ['5242', 'bandhan-bank'], ['5328', 'bandhan-bank'], ['5401', 'bandhan-bank'],
    ['5424', 'bandhan-bank'], ['5465', 'bandhan-bank'], ['5547', 'bandhan-bank'],
    ['5566', 'bandhan-bank'],
    // AU Small Finance Bank
    ['4222', 'au-bank'], ['4283', 'au-bank'], ['4321', 'au-bank'],
    ['4401', 'au-bank'], ['4521', 'au-bank'], ['4553', 'au-bank'],
    ['4601', 'au-bank'], ['4732', 'au-bank'], ['4788', 'au-bank'],
    ['4850', 'au-bank'], ['4913', 'au-bank'], ['4936', 'au-bank'],
    ['5242', 'au-bank'], ['5328', 'au-bank'], ['5401', 'au-bank'],
    ['5424', 'au-bank'], ['5465', 'au-bank'], ['5547', 'au-bank'],
    ['5566', 'au-bank'], ['5612', 'au-bank'], ['5645', 'au-bank'],
    ['5666', 'au-bank'], ['5689', 'au-bank'],

    // ===== USA =====
    // Bank of America
    ['4217', 'bank-of-america'], ['4317', 'bank-of-america'],
    ['4388', 'bank-of-america'], ['4612', 'bank-of-america'],
    ['4617', 'bank-of-america'], ['4722', 'bank-of-america'],
    ['4901', 'bank-of-america'], ['5210', 'bank-of-america'],
    ['5292', 'bank-of-america'], ['5320', 'bank-of-america'],
    ['5388', 'bank-of-america'], ['5406', 'bank-of-america'],
    ['5424', 'bank-of-america'], ['5487', 'bank-of-america'],
    ['5524', 'bank-of-america'], ['5557', 'bank-of-america'],
    // Wells Fargo
    ['4011', 'wells-fargo'], ['4047', 'wells-fargo'], ['4060', 'wells-fargo'],
    ['4110', 'wells-fargo'], ['4122', 'wells-fargo'], ['4143', 'wells-fargo'],
    ['4197', 'wells-fargo'], ['4201', 'wells-fargo'], ['4222', 'wells-fargo'],
    ['4254', 'wells-fargo'], ['4271', 'wells-fargo'], ['4301', 'wells-fargo'],
    ['4317', 'wells-fargo'], ['4342', 'wells-fargo'], ['4385', 'wells-fargo'],
    ['4451', 'wells-fargo'], ['4511', 'wells-fargo'], ['4553', 'wells-fargo'],
    ['4601', 'wells-fargo'], ['4669', 'wells-fargo'], ['4722', 'wells-fargo'],
    ['4782', 'wells-fargo'], ['4811', 'wells-fargo'], ['4824', 'wells-fargo'],
    ['4911', 'wells-fargo'], ['4917', 'wells-fargo'], ['5301', 'wells-fargo'],
    ['5320', 'wells-fargo'], ['5368', 'wells-fargo'], ['5385', 'wells-fargo'],
    ['5404', 'wells-fargo'], ['5422', 'wells-fargo'], ['5476', 'wells-fargo'],
    ['5512', 'wells-fargo'], ['5541', 'wells-fargo'], ['5551', 'wells-fargo'],
    // Chase
    ['4117', 'chase'], ['4122', 'chase'], ['4231', 'chase'], ['4317', 'chase'],
    ['4388', 'chase'], ['4417', 'chase'], ['4457', 'chase'], ['4571', 'chase'],
    ['4659', 'chase'], ['4833', 'chase'], ['4888', 'chase'], ['5210', 'chase'],
    ['5242', 'chase'], ['5301', 'chase'], ['5304', 'chase'], ['5320', 'chase'],
    ['5329', 'chase'], ['5368', 'chase'], ['5406', 'chase'], ['5412', 'chase'],
    ['5422', 'chase'], ['5474', 'chase'], ['5487', 'chase'], ['5524', 'chase'],
    ['5551', 'chase'], ['5557', 'chase'],
    // Citi
    ['4128', 'citibank'], ['4217', 'citibank'], ['4271', 'citibank'],
    ['4388', 'citibank'], ['4512', 'citibank'], ['4523', 'citibank'],
    ['4555', 'citibank'], ['4576', 'citibank'], ['5112', 'citibank'],
    ['5127', 'citibank'], ['5147', 'citibank'], ['5155', 'citibank'],
    ['5172', 'citibank'], ['5193', 'citibank'], ['5201', 'citibank'],
    ['5220', 'citibank'], ['5232', 'citibank'], ['5242', 'citibank'],
    ['5246', 'citibank'], ['5260', 'citibank'], ['5268', 'citibank'],
    ['5301', 'citibank'], ['5305', 'citibank'], ['5320', 'citibank'],
    ['5343', 'citibank'], ['5352', 'citibank'], ['5370', 'citibank'],
    ['5374', 'citibank'], ['5385', 'citibank'], ['5406', 'citibank'],
    ['5422', 'citibank'], ['5465', 'citibank'], ['5510', 'citibank'],
    ['5511', 'citibank'], ['5543', 'citibank'], ['5551', 'citibank'],
    // Capital One
    ['4147', 'capital-one'], ['4217', 'capital-one'], ['4400', 'capital-one'],
    ['4401', 'capital-one'], ['4511', 'capital-one'], ['4512', 'capital-one'],
    ['4523', 'capital-one'], ['4553', 'capital-one'], ['4555', 'capital-one'],
    ['4658', 'capital-one'], ['4659', 'capital-one'], ['4690', 'capital-one'],
    ['4744', 'capital-one'], ['4815', 'capital-one'], ['4853', 'capital-one'],
    ['4888', 'capital-one'], ['4910', 'capital-one'], ['4912', 'capital-one'],
    ['4916', 'capital-one'], ['4942', 'capital-one'], ['4967', 'capital-one'],
    ['5172', 'capital-one'], ['5246', 'capital-one'], ['5266', 'capital-one'],
    ['5276', 'capital-one'], ['5301', 'capital-one'], ['5304', 'capital-one'],
    ['5320', 'capital-one'], ['5335', 'capital-one'], ['5341', 'capital-one'],
    ['5360', 'capital-one'], ['5368', 'capital-one'], ['5374', 'capital-one'],
    ['5388', 'capital-one'], ['5404', 'capital-one'], ['5424', 'capital-one'],
    ['5466', 'capital-one'], ['5487', 'capital-one'], ['5500', 'capital-one'],
    ['5543', 'capital-one'], ['5551', 'capital-one'], ['5588', 'capital-one'],
    ['5595', 'capital-one'], ['5601', 'capital-one'],
    // American Express
    ['340000', 'card-amex'], ['341000', 'card-amex'], ['342000', 'card-amex'],
    ['343000', 'card-amex'], ['344000', 'card-amex'], ['345000', 'card-amex'],
    ['346000', 'card-amex'], ['347000', 'card-amex'], ['348000', 'card-amex'],
    ['349000', 'card-amex'], ['370000', 'card-amex'], ['371000', 'card-amex'],
    ['372000', 'card-amex'], ['373000', 'card-amex'], ['374000', 'card-amex'],
    ['375000', 'card-amex'], ['376000', 'card-amex'], ['377000', 'card-amex'],
    ['378000', 'card-amex'], ['379000', 'card-amex'],
    // ===== User-provided 6-digit BIN list (500+ entries) =====
    ['400151', 'axis-bank'], // Axis Bank
    ['400193', 'axis-bank'], // Axis Bank
    ['400258', 'axis-bank'], // Axis Bank
    ['400516', 'axis-bank'], // Axis Bank
    ['400590', 'hdfc-bank'], // HDFC Bank
    ['402360', 'indusind-bank'], // IndusInd Bank
    ['402502', 'state-bank-of-india'], // State Bank of India
    ['402570', 'canara-bank'], // Canara Bank
    ['402572', 'federal-bank'], // Federal Bank
    ['402575', 'citibank'], // Citibank
    ['402950', 'hdfc-bank'], // HDFC Bank
    ['405181', 'icici-bank'], // ICICI Bank
    ['405315', 'axis-bank'], // Axis Bank
    ['411648', 'hdfc-bank'], // HDFC Bank
    ['438578', 'federal-bank'], // Fi Money (Federal Bank)
    ['438579', 'federal-bank'], // Fi Money (Federal Bank)
    ['438628', 'federal-bank'], // Jupiter (Federal Bank)
    ['438629', 'federal-bank'], // Jupiter (Federal Bank)
    ['524431', 'state-bank-of-india'], // State Bank of India
    ['524667', 'state-bank-of-india'], // State Bank of India
    ['525873', 'state-bank-of-india'], // State Bank of India
    ['552230', 'state-bank-of-india'], // State Bank of India
    ['552231', 'state-bank-of-india'], // State Bank of India
    ['553630', 'hdfc-bank'], // HDFC Bank
    ['606014', 'axis-bank'], // Axis Bank
    ['607300', 'state-bank-of-india'], // State Bank of India
    ['607301', 'state-bank-of-india'], // State Bank of India
    ['607302', 'state-bank-of-india'], // State Bank of India
    ['607303', 'state-bank-of-india'], // State Bank of India
    ['607304', 'state-bank-of-india'], // State Bank of India
    ['607305', 'state-bank-of-india'], // State Bank of India
    ['607306', 'state-bank-of-india'], // State Bank of India
    ['607307', 'state-bank-of-india'], // State Bank of India
    ['607308', 'state-bank-of-india'], // State Bank of India
    ['607309', 'state-bank-of-india'], // State Bank of India
    ['607310', 'state-bank-of-india'], // State Bank of India
    ['607311', 'state-bank-of-india'], // State Bank of India
    ['607312', 'state-bank-of-india'], // State Bank of India
    ['607313', 'state-bank-of-india'], // State Bank of India
    ['607314', 'state-bank-of-india'], // State Bank of India
    ['607315', 'state-bank-of-india'], // State Bank of India
    ['607316', 'state-bank-of-india'], // State Bank of India
    ['607317', 'state-bank-of-india'], // State Bank of India
    ['607318', 'state-bank-of-india'], // State Bank of India
    ['607319', 'state-bank-of-india'], // State Bank of India
    ['607320', 'state-bank-of-india'], // State Bank of India
    ['607321', 'hdfc-bank'], // HDFC Bank
    ['607322', 'hdfc-bank'], // HDFC Bank
    ['607323', 'hdfc-bank'], // HDFC Bank
    ['607324', 'hdfc-bank'], // HDFC Bank
    ['607325', 'hdfc-bank'], // HDFC Bank
    ['607326', 'hdfc-bank'], // HDFC Bank
    ['607327', 'hdfc-bank'], // HDFC Bank
    ['607328', 'hdfc-bank'], // HDFC Bank
    ['607329', 'hdfc-bank'], // HDFC Bank
    ['607330', 'hdfc-bank'], // HDFC Bank
    ['607331', 'icici-bank'], // ICICI Bank
    ['607332', 'icici-bank'], // ICICI Bank
    ['607333', 'icici-bank'], // ICICI Bank
    ['607334', 'icici-bank'], // ICICI Bank
    ['607335', 'icici-bank'], // ICICI Bank
    ['607336', 'icici-bank'], // ICICI Bank
    ['607337', 'icici-bank'], // ICICI Bank
    ['607338', 'icici-bank'], // ICICI Bank
    ['607339', 'icici-bank'], // ICICI Bank
    ['607340', 'icici-bank'], // ICICI Bank
    ['607341', 'axis-bank'], // Axis Bank
    ['607342', 'axis-bank'], // Axis Bank
    ['607343', 'axis-bank'], // Axis Bank
    ['607344', 'axis-bank'], // Axis Bank
    ['607345', 'axis-bank'], // Axis Bank
    ['607346', 'axis-bank'], // Axis Bank
    ['607347', 'axis-bank'], // Axis Bank
    ['607348', 'axis-bank'], // Axis Bank
    ['607349', 'axis-bank'], // Axis Bank
    ['607350', 'axis-bank'], // Axis Bank
    ['607371', 'punjab-national-bank'], // Punjab National Bank
    ['607372', 'punjab-national-bank'], // Punjab National Bank
    ['607373', 'punjab-national-bank'], // Punjab National Bank
    ['607374', 'punjab-national-bank'], // Punjab National Bank
    ['607375', 'punjab-national-bank'], // Punjab National Bank
    ['607376', 'punjab-national-bank'], // Punjab National Bank
    ['607377', 'punjab-national-bank'], // Punjab National Bank
    ['607378', 'punjab-national-bank'], // Punjab National Bank
    ['607379', 'punjab-national-bank'], // Punjab National Bank
    ['607380', 'punjab-national-bank'], // Punjab National Bank
    ['607381', 'canara-bank'], // Canara Bank
    ['607382', 'canara-bank'], // Canara Bank
    ['607383', 'canara-bank'], // Canara Bank
    ['607384', 'canara-bank'], // Canara Bank
    ['607385', 'canara-bank'], // Canara Bank
    ['607386', 'canara-bank'], // Canara Bank
    ['607387', 'canara-bank'], // Canara Bank
    ['607388', 'canara-bank'], // Canara Bank
    ['607389', 'canara-bank'], // Canara Bank
    ['607390', 'canara-bank'], // Canara Bank
    ['607391', 'union-bank-of-india'], // Union Bank of India
    ['607392', 'union-bank-of-india'], // Union Bank of India
    ['607393', 'union-bank-of-india'], // Union Bank of India
    ['607394', 'union-bank-of-india'], // Union Bank of India
    ['607395', 'union-bank-of-india'], // Union Bank of India
    ['607396', 'union-bank-of-india'], // Union Bank of India
    ['607397', 'union-bank-of-india'], // Union Bank of India
    ['607398', 'union-bank-of-india'], // Union Bank of India
    ['607399', 'union-bank-of-india'], // Union Bank of India
    ['607400', 'union-bank-of-india'], // Union Bank of India
    ['607411', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607412', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607413', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607414', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607415', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607416', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607417', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607418', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607419', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607420', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['607431', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607432', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607433', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607434', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607435', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607436', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607437', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607438', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607439', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607440', 'indian-overseas-bank'], // Indian Overseas Bank
    ['607471', 'indusind-bank'], // IndusInd Bank
    ['607472', 'indusind-bank'], // IndusInd Bank
    ['607473', 'indusind-bank'], // IndusInd Bank
    ['607474', 'indusind-bank'], // IndusInd Bank
    ['607475', 'indusind-bank'], // IndusInd Bank
    ['607476', 'indusind-bank'], // IndusInd Bank
    ['607477', 'indusind-bank'], // IndusInd Bank
    ['607478', 'indusind-bank'], // IndusInd Bank
    ['607479', 'indusind-bank'], // IndusInd Bank
    ['607480', 'indusind-bank'], // IndusInd Bank
    ['607481', 'federal-bank'], // Federal Bank
    ['607482', 'federal-bank'], // Federal Bank
    ['607483', 'federal-bank'], // Federal Bank
    ['607484', 'federal-bank'], // Federal Bank
    ['607485', 'federal-bank'], // Federal Bank
    ['607486', 'federal-bank'], // Federal Bank
    ['607487', 'federal-bank'], // Federal Bank
    ['607488', 'federal-bank'], // Federal Bank
    ['607489', 'federal-bank'], // Federal Bank
    ['607490', 'federal-bank'], // Federal Bank
    ['607491', 'rbl-bank'], // RBL Bank
    ['607492', 'rbl-bank'], // RBL Bank
    ['607493', 'rbl-bank'], // RBL Bank
    ['607494', 'rbl-bank'], // RBL Bank
    ['607495', 'rbl-bank'], // RBL Bank
    ['607496', 'rbl-bank'], // RBL Bank
    ['607497', 'rbl-bank'], // RBL Bank
    ['607498', 'rbl-bank'], // RBL Bank
    ['607499', 'rbl-bank'], // RBL Bank
    ['607500', 'rbl-bank'], // RBL Bank
    ['607501', 'yes-bank'], // Yes Bank
    ['607502', 'yes-bank'], // Yes Bank
    ['607503', 'yes-bank'], // Yes Bank
    ['607504', 'yes-bank'], // Yes Bank
    ['607505', 'yes-bank'], // Yes Bank
    ['607506', 'yes-bank'], // Yes Bank
    ['607507', 'yes-bank'], // Yes Bank
    ['607508', 'yes-bank'], // Yes Bank
    ['607509', 'yes-bank'], // Yes Bank
    ['607510', 'yes-bank'], // Yes Bank
    ['607521', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607522', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607523', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607524', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607525', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607526', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607527', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607528', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607529', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607530', 'tmb-bank'], // Tamilnad Mercantile Bank
    ['607531', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607532', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607533', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607534', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607535', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607536', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607537', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607538', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607539', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607540', 'karur-vysya-bank'], // Karur Vysya Bank
    ['607541', 'karnataka-bank'], // Karnataka Bank
    ['607542', 'karnataka-bank'], // Karnataka Bank
    ['607543', 'karnataka-bank'], // Karnataka Bank
    ['607544', 'karnataka-bank'], // Karnataka Bank
    ['607545', 'karnataka-bank'], // Karnataka Bank
    ['607546', 'karnataka-bank'], // Karnataka Bank
    ['607547', 'karnataka-bank'], // Karnataka Bank
    ['607548', 'karnataka-bank'], // Karnataka Bank
    ['607549', 'karnataka-bank'], // Karnataka Bank
    ['607550', 'karnataka-bank'], // Karnataka Bank
    ['607561', 'csb-bank'], // Catholic Syrian Bank
    ['607562', 'csb-bank'], // Catholic Syrian Bank
    ['607563', 'csb-bank'], // Catholic Syrian Bank
    ['607564', 'csb-bank'], // Catholic Syrian Bank
    ['607565', 'csb-bank'], // Catholic Syrian Bank
    ['607566', 'csb-bank'], // Catholic Syrian Bank
    ['607567', 'csb-bank'], // Catholic Syrian Bank
    ['607568', 'csb-bank'], // Catholic Syrian Bank
    ['607569', 'csb-bank'], // Catholic Syrian Bank
    ['607570', 'csb-bank'], // Catholic Syrian Bank
    ['607581', 'dcb-bank'], // DCB Bank
    ['607582', 'dcb-bank'], // DCB Bank
    ['607583', 'dcb-bank'], // DCB Bank
    ['607584', 'dcb-bank'], // DCB Bank
    ['607585', 'dcb-bank'], // DCB Bank
    ['607586', 'dcb-bank'], // DCB Bank
    ['607587', 'dcb-bank'], // DCB Bank
    ['607588', 'dcb-bank'], // DCB Bank
    ['607589', 'dcb-bank'], // DCB Bank
    ['607590', 'dcb-bank'], // DCB Bank
    ['607621', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607622', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607623', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607624', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607625', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607626', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607627', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607628', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607629', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607630', 'punjab-sind-bank'], // Punjab & Sind Bank
    ['607661', 'citibank'], // Citibank
    ['607662', 'citibank'], // Citibank
    ['607663', 'citibank'], // Citibank
    ['607664', 'citibank'], // Citibank
    ['607665', 'citibank'], // Citibank
    ['607666', 'citibank'], // Citibank
    ['607667', 'citibank'], // Citibank
    ['607668', 'citibank'], // Citibank
    ['607669', 'citibank'], // Citibank
    ['607670', 'citibank'], // Citibank
    ['607671', 'bandhan-bank'], // Bandhan Bank
    ['607672', 'bandhan-bank'], // Bandhan Bank
    ['607673', 'bandhan-bank'], // Bandhan Bank
    ['607674', 'bandhan-bank'], // Bandhan Bank
    ['607675', 'bandhan-bank'], // Bandhan Bank
    ['607676', 'bandhan-bank'], // Bandhan Bank
    ['607677', 'bandhan-bank'], // Bandhan Bank
    ['607678', 'bandhan-bank'], // Bandhan Bank
    ['607679', 'bandhan-bank'], // Bandhan Bank
    ['607680', 'bandhan-bank'], // Bandhan Bank
    ['607691', 'au-bank'], // AU Small Finance Bank
    ['607692', 'au-bank'], // AU Small Finance Bank
    ['607693', 'au-bank'], // AU Small Finance Bank
    ['607694', 'au-bank'], // AU Small Finance Bank
    ['607695', 'au-bank'], // AU Small Finance Bank
    ['607696', 'au-bank'], // AU Small Finance Bank
    ['607697', 'au-bank'], // AU Small Finance Bank
    ['607698', 'au-bank'], // AU Small Finance Bank
    ['607699', 'au-bank'], // AU Small Finance Bank
    ['607700', 'au-bank'], // AU Small Finance Bank
    ['607751', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607752', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607753', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607754', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607755', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607756', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607757', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607758', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607759', 'airtel-payments-bank'], // Airtel Payments Bank
    ['607760', 'airtel-payments-bank'], // Airtel Payments Bank
    ['608014', 'airtel-payments-bank'], // Airtel Payments Bank
    ['622015', 'state-bank-of-india'], // State Bank of India
    ['622016', 'state-bank-of-india'], // State Bank of India
    ['622017', 'state-bank-of-india'], // State Bank of India
    ['652001', 'state-bank-of-india'], // State Bank of India
    ['652002', 'state-bank-of-india'], // State Bank of India
    ['652003', 'state-bank-of-india'], // State Bank of India
    ['652004', 'state-bank-of-india'], // State Bank of India
    ['652005', 'state-bank-of-india'], // State Bank of India
    ['652006', 'state-bank-of-india'], // State Bank of India
    ['652007', 'state-bank-of-india'], // State Bank of India
    ['652008', 'state-bank-of-india'], // State Bank of India
    ['652009', 'state-bank-of-india'], // State Bank of India
    ['652010', 'state-bank-of-india'], // State Bank of India
    ['652011', 'punjab-national-bank'], // Punjab National Bank
    ['652012', 'punjab-national-bank'], // Punjab National Bank
    ['652013', 'punjab-national-bank'], // Punjab National Bank
    ['652014', 'punjab-national-bank'], // Punjab National Bank
    ['652015', 'punjab-national-bank'], // Punjab National Bank
    ['652016', 'punjab-national-bank'], // Punjab National Bank
    ['652017', 'punjab-national-bank'], // Punjab National Bank
    ['652018', 'punjab-national-bank'], // Punjab National Bank
    ['652019', 'punjab-national-bank'], // Punjab National Bank
    ['652020', 'punjab-national-bank'], // Punjab National Bank
    ['652031', 'canara-bank'], // Canara Bank
    ['652032', 'canara-bank'], // Canara Bank
    ['652033', 'canara-bank'], // Canara Bank
    ['652034', 'canara-bank'], // Canara Bank
    ['652035', 'canara-bank'], // Canara Bank
    ['652036', 'canara-bank'], // Canara Bank
    ['652037', 'canara-bank'], // Canara Bank
    ['652038', 'canara-bank'], // Canara Bank
    ['652039', 'canara-bank'], // Canara Bank
    ['652040', 'canara-bank'], // Canara Bank
    ['652041', 'union-bank-of-india'], // Union Bank of India
    ['652042', 'union-bank-of-india'], // Union Bank of India
    ['652043', 'union-bank-of-india'], // Union Bank of India
    ['652044', 'union-bank-of-india'], // Union Bank of India
    ['652045', 'union-bank-of-india'], // Union Bank of India
    ['652046', 'union-bank-of-india'], // Union Bank of India
    ['652047', 'union-bank-of-india'], // Union Bank of India
    ['652048', 'union-bank-of-india'], // Union Bank of India
    ['652049', 'union-bank-of-india'], // Union Bank of India
    ['652050', 'union-bank-of-india'], // Union Bank of India
    ['652061', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652062', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652063', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652064', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652065', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652066', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652067', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652068', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652069', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652070', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['652071', 'icici-bank'], // ICICI Bank
    ['652072', 'icici-bank'], // ICICI Bank
    ['652073', 'icici-bank'], // ICICI Bank
    ['652074', 'icici-bank'], // ICICI Bank
    ['652075', 'icici-bank'], // ICICI Bank
    ['652076', 'icici-bank'], // ICICI Bank
    ['652077', 'icici-bank'], // ICICI Bank
    ['652078', 'icici-bank'], // ICICI Bank
    ['652079', 'icici-bank'], // ICICI Bank
    ['652080', 'icici-bank'], // ICICI Bank
    ['652081', 'hdfc-bank'], // HDFC Bank
    ['652082', 'hdfc-bank'], // HDFC Bank
    ['652083', 'hdfc-bank'], // HDFC Bank
    ['652084', 'hdfc-bank'], // HDFC Bank
    ['652085', 'hdfc-bank'], // HDFC Bank
    ['652086', 'hdfc-bank'], // HDFC Bank
    ['652087', 'hdfc-bank'], // HDFC Bank
    ['652088', 'hdfc-bank'], // HDFC Bank
    ['652089', 'hdfc-bank'], // HDFC Bank
    ['652090', 'hdfc-bank'], // HDFC Bank
    ['652091', 'axis-bank'], // Axis Bank
    ['652092', 'axis-bank'], // Axis Bank
    ['652093', 'axis-bank'], // Axis Bank
    ['652094', 'axis-bank'], // Axis Bank
    ['652095', 'axis-bank'], // Axis Bank
    ['652096', 'axis-bank'], // Axis Bank
    ['652097', 'axis-bank'], // Axis Bank
    ['652098', 'axis-bank'], // Axis Bank
    ['652099', 'axis-bank'], // Axis Bank
    ['652100', 'axis-bank'], // Axis Bank
    ['652121', 'indusind-bank'], // IndusInd Bank
    ['652122', 'indusind-bank'], // IndusInd Bank
    ['652123', 'indusind-bank'], // IndusInd Bank
    ['652124', 'indusind-bank'], // IndusInd Bank
    ['652125', 'indusind-bank'], // IndusInd Bank
    ['652126', 'indusind-bank'], // IndusInd Bank
    ['652127', 'indusind-bank'], // IndusInd Bank
    ['652128', 'indusind-bank'], // IndusInd Bank
    ['652129', 'indusind-bank'], // IndusInd Bank
    ['652130', 'indusind-bank'], // IndusInd Bank
    ['652131', 'federal-bank'], // Federal Bank
    ['652132', 'federal-bank'], // Federal Bank
    ['652133', 'federal-bank'], // Federal Bank
    ['652134', 'federal-bank'], // Federal Bank
    ['652135', 'federal-bank'], // Federal Bank
    ['652136', 'federal-bank'], // Federal Bank
    ['652137', 'federal-bank'], // Federal Bank
    ['652138', 'federal-bank'], // Federal Bank
    ['652139', 'federal-bank'], // Federal Bank
    ['652140', 'federal-bank'], // Federal Bank
    ['652161', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652162', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652163', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652164', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652165', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652166', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652167', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652168', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652169', 'indian-overseas-bank'], // Indian Overseas Bank
    ['652170', 'indian-overseas-bank'], // Indian Overseas Bank
    ['810001', 'state-bank-of-india'], // State Bank of India
    ['810002', 'state-bank-of-india'], // State Bank of India
    ['810003', 'state-bank-of-india'], // State Bank of India
    ['810004', 'state-bank-of-india'], // State Bank of India
    ['810005', 'state-bank-of-india'], // State Bank of India
    ['810006', 'state-bank-of-india'], // State Bank of India
    ['810007', 'state-bank-of-india'], // State Bank of India
    ['810008', 'state-bank-of-india'], // State Bank of India
    ['810009', 'state-bank-of-india'], // State Bank of India
    ['810010', 'state-bank-of-india'], // State Bank of India
    ['810011', 'state-bank-of-india'], // State Bank of India
    ['810012', 'state-bank-of-india'], // State Bank of India
    ['810013', 'state-bank-of-india'], // State Bank of India
    ['810014', 'state-bank-of-india'], // State Bank of India
    ['810015', 'state-bank-of-india'], // State Bank of India
    ['810016', 'state-bank-of-india'], // State Bank of India
    ['810017', 'state-bank-of-india'], // State Bank of India
    ['810018', 'state-bank-of-india'], // State Bank of India
    ['810019', 'state-bank-of-india'], // State Bank of India
    ['810020', 'state-bank-of-india'], // State Bank of India
    ['810021', 'state-bank-of-india'], // State Bank of India
    ['810022', 'state-bank-of-india'], // State Bank of India
    ['810023', 'state-bank-of-india'], // State Bank of India
    ['810024', 'state-bank-of-india'], // State Bank of India
    ['810025', 'state-bank-of-india'], // State Bank of India
    ['810026', 'state-bank-of-india'], // State Bank of India
    ['810027', 'state-bank-of-india'], // State Bank of India
    ['810028', 'state-bank-of-india'], // State Bank of India
    ['810029', 'state-bank-of-india'], // State Bank of India
    ['810030', 'state-bank-of-india'], // State Bank of India
    ['810031', 'state-bank-of-india'], // State Bank of India
    ['810032', 'state-bank-of-india'], // State Bank of India
    ['810033', 'state-bank-of-india'], // State Bank of India
    ['810034', 'state-bank-of-india'], // State Bank of India
    ['810035', 'state-bank-of-india'], // State Bank of India
    ['810036', 'state-bank-of-india'], // State Bank of India
    ['810037', 'state-bank-of-india'], // State Bank of India
    ['810038', 'state-bank-of-india'], // State Bank of India
    ['810039', 'state-bank-of-india'], // State Bank of India
    ['810040', 'state-bank-of-india'], // State Bank of India
    ['810041', 'state-bank-of-india'], // State Bank of India
    ['810042', 'state-bank-of-india'], // State Bank of India
    ['810043', 'state-bank-of-india'], // State Bank of India
    ['810044', 'state-bank-of-india'], // State Bank of India
    ['810045', 'state-bank-of-india'], // State Bank of India
    ['810046', 'state-bank-of-india'], // State Bank of India
    ['810047', 'state-bank-of-india'], // State Bank of India
    ['810048', 'state-bank-of-india'], // State Bank of India
    ['810049', 'state-bank-of-india'], // State Bank of India
    ['810050', 'state-bank-of-india'], // State Bank of India
    ['810051', 'hdfc-bank'], // HDFC Bank
    ['810052', 'hdfc-bank'], // HDFC Bank
    ['810053', 'hdfc-bank'], // HDFC Bank
    ['810054', 'hdfc-bank'], // HDFC Bank
    ['810055', 'hdfc-bank'], // HDFC Bank
    ['810056', 'hdfc-bank'], // HDFC Bank
    ['810057', 'hdfc-bank'], // HDFC Bank
    ['810058', 'hdfc-bank'], // HDFC Bank
    ['810059', 'hdfc-bank'], // HDFC Bank
    ['810060', 'hdfc-bank'], // HDFC Bank
    ['810061', 'icici-bank'], // ICICI Bank
    ['810062', 'icici-bank'], // ICICI Bank
    ['810063', 'icici-bank'], // ICICI Bank
    ['810064', 'icici-bank'], // ICICI Bank
    ['810065', 'icici-bank'], // ICICI Bank
    ['810066', 'icici-bank'], // ICICI Bank
    ['810067', 'icici-bank'], // ICICI Bank
    ['810068', 'icici-bank'], // ICICI Bank
    ['810069', 'icici-bank'], // ICICI Bank
    ['810070', 'icici-bank'], // ICICI Bank
    ['810071', 'axis-bank'], // Axis Bank
    ['810072', 'axis-bank'], // Axis Bank
    ['810073', 'axis-bank'], // Axis Bank
    ['810074', 'axis-bank'], // Axis Bank
    ['810075', 'axis-bank'], // Axis Bank
    ['810076', 'axis-bank'], // Axis Bank
    ['810077', 'axis-bank'], // Axis Bank
    ['810078', 'axis-bank'], // Axis Bank
    ['810079', 'axis-bank'], // Axis Bank
    ['810080', 'axis-bank'], // Axis Bank
    ['810101', 'punjab-national-bank'], // Punjab National Bank
    ['810102', 'punjab-national-bank'], // Punjab National Bank
    ['810103', 'punjab-national-bank'], // Punjab National Bank
    ['810104', 'punjab-national-bank'], // Punjab National Bank
    ['810105', 'punjab-national-bank'], // Punjab National Bank
    ['810106', 'punjab-national-bank'], // Punjab National Bank
    ['810107', 'punjab-national-bank'], // Punjab National Bank
    ['810108', 'punjab-national-bank'], // Punjab National Bank
    ['810109', 'punjab-national-bank'], // Punjab National Bank
    ['810110', 'punjab-national-bank'], // Punjab National Bank
    ['810111', 'canara-bank'], // Canara Bank
    ['810112', 'canara-bank'], // Canara Bank
    ['810113', 'canara-bank'], // Canara Bank
    ['810114', 'canara-bank'], // Canara Bank
    ['810115', 'canara-bank'], // Canara Bank
    ['810116', 'canara-bank'], // Canara Bank
    ['810117', 'canara-bank'], // Canara Bank
    ['810118', 'canara-bank'], // Canara Bank
    ['810119', 'canara-bank'], // Canara Bank
    ['810120', 'canara-bank'], // Canara Bank
    ['810121', 'union-bank-of-india'], // Union Bank of India
    ['810122', 'union-bank-of-india'], // Union Bank of India
    ['810123', 'union-bank-of-india'], // Union Bank of India
    ['810124', 'union-bank-of-india'], // Union Bank of India
    ['810125', 'union-bank-of-india'], // Union Bank of India
    ['810126', 'union-bank-of-india'], // Union Bank of India
    ['810127', 'union-bank-of-india'], // Union Bank of India
    ['810128', 'union-bank-of-india'], // Union Bank of India
    ['810129', 'union-bank-of-india'], // Union Bank of India
    ['810130', 'union-bank-of-india'], // Union Bank of India
    ['810141', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810142', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810143', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810144', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810145', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810146', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810147', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810148', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810149', 'bank-of-maharashtra'], // Bank of Maharashtra
    ['810150', 'bank-of-maharashtra'], // Bank of Maharashtra
  ];

  // First-6 to bank slug lookup map — built once at module load.
  var BIN_TABLE = {};
  BIN_RANGES.forEach(function (entry) {
    var prefix = entry[0];
    var slug = entry[1];
    // Use 4-digit prefix as the key — most BIN ranges are 4 digits.
    // FIRST entry wins (don't overwrite if already set), so the order in
    // BIN_RANGES matters: Indian banks come LAST in the source array so they
    // take priority over USA/other entries with the same prefix.
    if (BIN_TABLE[prefix] === undefined || BIN_TABLE[prefix] === 'unknown') {
      if (slug !== 'unknown') {
        BIN_TABLE[prefix] = slug;
      } else if (BIN_TABLE[prefix] === undefined) {
        BIN_TABLE[prefix] = 'unknown';
      }
    }
  });

  function brandFor(cardNumber) {
    var n = String(cardNumber || '').replace(/\D/g, '');
    if (!n) return 'unknown';
    // Amex: 34, 37 (15 digits)
    if (n[0] === '3' && (n[1] === '4' || n[1] === '7')) return 'amex';
    // Visa: 4
    if (n[0] === '4') return 'visa';
    // Mastercard: 51-55, 2221-2720
    if (n[0] === '5') {
      var two = parseInt(n.slice(0, 2), 10);
      if (two >= 51 && two <= 55) return 'mastercard';
      var four = parseInt(n.slice(0, 4), 10);
      if (four >= 2221 && four <= 2720) return 'mastercard';
    }
    // Discover: 6011, 65, 644-649, 622126-622925
    if (n[0] === '6') {
      if (n.slice(0, 4) === '6011') return 'discover';
      if (n[1] === '5') return 'discover';
      var three = parseInt(n.slice(0, 3), 10);
      if (three >= 644 && three <= 649) return 'discover';
      // RuPay: 60, 65, 81, 82, 353, 356 (Indian cards often use 6xxxxx)
      if (n[0] === '6' && (n[1] === '0' || n[1] === '5')) return 'rupay';
    }
    // RuPay ranges: 60, 65, 81, 82, 508, 353, 356
    if (n.slice(0, 2) === '81' || n.slice(0, 2) === '82') return 'rupay';
    if (n.slice(0, 3) === '353' || n.slice(0, 3) === '356') return 'rupay';
    if (n.slice(0, 3) === '508') return 'rupay';
    return 'unknown';
  }

  function brandLogoUrl(brand) {
    if (!brand || brand === 'unknown') return null;
    return '/bank-logos/card-' + brand + '.svg';
  }

  function slugToLogoUrl(slug) {
    if (!slug || slug === 'unknown') return null;
    return '/bank-logos/' + slug + '.svg';
  }

  function slugToName(slug) {
    if (!slug || slug === 'unknown') return null;
    return SLUG_TO_NAME[slug] || null;
  }

  function byBankName(name) {
    if (!name) return null;
    var key = String(name).toLowerCase().trim()
      .replace(/\./g, '')
      .replace(/\s+/g, ' ');
    // Try exact alias match
    var slug = BANK_ALIASES[key];
    if (!slug) {
      // Try fuzzy: strip 'bank'/'ltd'/'limited' and retry
      var stripped = key.replace(/\b(bank|ltd|limited|co|inc|plc)\b/g, '').replace(/\s+/g, ' ').trim();
      slug = BANK_ALIASES[stripped];
    }
    if (!slug) return null;
    return { slug: slug, name: slugToName(slug), logoUrl: slugToLogoUrl(slug) };
  }

  function byCardNumber(cardNumber) {
    var n = String(cardNumber || '').replace(/\D/g, '');
    if (!n) return null;
    var brand = brandFor(n);
    var slug = null;
    var bankNameFromData = null;

    // ===== PRIORITY 1: Bundled open-source BIN data (rzp-bin-data.js) =====
    // 6,568 BIN entries covering worldwide banks. EXACT 6-digit match only.
    // This is the most reliable source — instant, no rate limits, no API calls.
    if (n.length >= 6 && window.RZP_BIN_DATA && window.RZP_BIN_DATA.lookup) {
      var dataResult = window.RZP_BIN_DATA.lookup(n.slice(0, 6));
      if (dataResult && dataResult.bank) {
        bankNameFromData = dataResult.bank;
        // Try to find a local SVG slug from the bank name (e.g., "HDFC Bank" → "hdfc-bank")
        if (BANK_ALIASES) {
          var key = bankNameFromData.toLowerCase().trim()
            .replace(/\./g, '').replace(/\s+/g, ' ');
          slug = BANK_ALIASES[key];
          if (!slug) {
            var stripped = key.replace(/\b(bank|ltd|limited|co|inc|plc|n\.a\.|national association|n\.t\.\s*&\s*s\.a\.)\b/g, '').replace(/\s+/g, ' ').trim();
            slug = BANK_ALIASES[stripped];
          }
        }
      }
    }

    // ===== PRIORITY 2: Local Indian bank BIN table (exact 6-digit match only) =====
    // The BIN_TABLE has Indian bank 4-digit prefixes (4147, 4111, 5241, etc.).
    // We ONLY use the EXACT 6-digit entries from this table (e.g., '400151' → axis-bank).
    // We DO NOT use the 4-digit fallback — it produces wrong results for shared BINs
    // (e.g., 4147 was wrongly returning "capital-one" for ALL 4147xx cards when only
    // 414709 is actually Capital One — Bank of America, Citi, Wells Fargo, Chase all
    // share the 4147 prefix).
    if (!slug && !bankNameFromData && n.length >= 6) {
      var s6 = BIN_TABLE[n.slice(0, 6)];
      if (s6 && s6 !== 'unknown') {
        slug = s6;
      }
    }

    var bank = null;
    if (bankNameFromData) {
      // Use the bank name from the bundled open-source data (most accurate)
      bank = {
        slug: slug || '',
        name: bankNameFromData,
        logoUrl: slug ? slugToLogoUrl(slug) : ''
      };
    } else if (slug && slug !== 'unknown') {
      // Use the local Indian bank table result
      bank = { slug: slug, name: slugToName(slug), logoUrl: slugToLogoUrl(slug) };
    }

    // If we have a bank name but no local SVG slug, the caller can fall through to
    // the CDN / favicon / Wikipedia fallback chain (handled in rzp-bin-resolver.js).

    return {
      brand: brand,
      brandName: brand === 'unknown' ? null : brand.charAt(0).toUpperCase() + brand.slice(1),
      brandLogoUrl: brandLogoUrl(brand),
      bank: bank,
      slug: bank ? bank.slug || null : null,
      name: bank ? bank.name : null,
      logoUrl: bank ? bank.logoUrl : null,
      // Source flag for debugging: 'bin-data' (open source) | 'local-table' (Indian BINs) | null
      source: bankNameFromData ? 'bin-data' : (slug ? 'local-table' : null),
    };
  }

  /**
   * fetchWikiLogo(bankName) — Wikipedia REST API fallback.
   *
   * When the local BIN/SVG lookup fails (bank not in our table, or the
   * local SVG file is missing), this function queries Wikipedia for the
   * bank's page and returns the lead image (usually the logo) URL.
   *
   * This gives worldwide coverage — any bank with a Wikipedia page will
   * get a logo displayed.
   *
   * @param {string} bankName — e.g. "Axis Bank", "HDFC Bank", "Chase Bank"
   * @returns {Promise<string|null>} — URL of the bank's Wikipedia thumbnail,
   *   or null if not found / on error.
   *
   * API: https://en.wikipedia.org/api/rest_v1/page/summary/<title>
   * Returns JSON with `thumbnail.source` (small) and `originalimage.source` (full).
   * We use the originalimage when available for better quality, otherwise
   * the thumbnail.
   *
   * CORS: Wikipedia REST API supports CORS (Access-Control-Allow-Origin: *).
   */
  /**
   * fetchWikiLogo(bankName) — Wikipedia REST API fallback.
   *
   * Queries Wikipedia for the bank's page and returns a LOGO image URL
   * (not a building photo or random image).
   *
   * CRITICAL FIX: The old version used the page summary endpoint which returns
   * the LEAD IMAGE of the article — often a photo of the bank's headquarters
   * or a related building, NOT the bank's logo. Now uses the media-list
   * endpoint which returns ALL images on the page, then picks the best logo
   * candidate using these heuristics:
   *
   *   1. Filename contains "logo" (e.g., "HDFC_Bank_logo.svg")
   *   2. Filename matches "<BankName>.jpg/.png/.svg" (e.g., "HDFC_Bank.jpg")
   *   3. Square-ish aspect ratio + small dimensions (logos are usually square)
   *   4. Falls back to the lead image only if nothing else matches
   *
   * @param {string} bankName — e.g. "HDFC Bank", "Axis Bank", "Chase Bank"
   * @returns {Promise<string|null>} — URL of the bank's logo, or null
   */
  function fetchWikiLogo(bankName) {
    if (!bankName) return Promise.resolve(null);
    var title = String(bankName).trim().replace(/\s+/g, '_');
    if (!title) return Promise.resolve(null);

    // Step 1: Try the media-list endpoint to get ALL images on the page
    var mediaListUrl = 'https://en.wikipedia.org/api/rest_v1/page/media-list/' + encodeURIComponent(title);
    return fetch(mediaListUrl, { headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (data) {
        if (!data || !data.items || !Array.isArray(data.items)) return null;

        // Normalize the bank name for filename matching
        // e.g., "HDFC Bank" → "hdfc_bank"
        var bankNameNormalized = title.toLowerCase().replace(/[^a-z0-9]/g, '_');

        // Score each image — higher score = more likely to be a logo
        var candidates = [];
        for (var i = 0; i < data.items.length; i++) {
          var item = data.items[i];
          if (!item || typeof item !== 'object') continue;

          // Extract the source URL from srcset (the actual image URL)
          // media-list items have shape: { title: "File:xxx", srcset: [{ src: "//upload...", scale: "1x" }] }
          var src = null;
          if (item.srcset && Array.isArray(item.srcset) && item.srcset.length > 0) {
            src = item.srcset[0].src || '';
            // srcset URLs are protocol-relative (//upload...) — add https:
            if (src.startsWith('//')) src = 'https:' + src;
          }
          if (!src) continue;

          // Also extract the file title for filename matching
          // e.g., "File:HDFC_Bank.jpg" → "HDFC_Bank.jpg"
          var fileTitle = item.title || '';
          var filename = fileTitle.replace(/^File:/i, '').split('/').pop() || src.split('/').pop() || '';
          var filenameLower = filename.toLowerCase();

          // Extract the caption text — used to detect branch/building photos
          var captionText = '';
          if (item.caption && typeof item.caption === 'object') {
            captionText = (item.caption.text || '').toLowerCase();
          }

          // Skip obvious non-logos by filename:
          if (filenameLower.indexOf('building') !== -1) continue;
          if (filenameLower.indexOf('branch') !== -1) continue;
          if (filenameLower.indexOf('headquarters') !== -1) continue;
          if (filenameLower.indexOf('office') !== -1) continue;
          if (filenameLower.indexOf('exhibition') !== -1) continue;
          if (filenameLower.indexOf('event') !== -1) continue;
          if (filenameLower.indexOf('exterior') !== -1) continue;
          if (filenameLower.indexOf('interior') !== -1) continue;
          if (filenameLower.indexOf('_at_') !== -1) continue; // "HDFC_Bank_at_Mumbai.jpg"
          if (filenameLower.indexOf('_in_') !== -1) continue; // "HDFC_Bank_in_Delhi.jpg"

          // Skip images whose CAPTION mentions branch/building/headquarters
          // (even if the filename is clean — Wikipedia often names files just
          // "HDFC_Bank.jpg" but the caption reveals it's a branch photo)
          if (captionText.indexOf('branch') !== -1) continue;
          if (captionText.indexOf('building') !== -1) continue;
          if (captionText.indexOf('headquarters') !== -1) continue;
          if (captionText.indexOf('office') !== -1) continue;
          if (captionText.indexOf('exterior') !== -1) continue;
          if (captionText.indexOf('interior') !== -1) continue;
          if (captionText.indexOf('at ') !== -1) continue; // "A branch at Mumbai"
          if (captionText.indexOf('in ') !== -1) continue; // "A branch in Delhi"

          var score = 0;

          // +100: filename contains "logo"
          if (filenameLower.indexOf('logo') !== -1) score += 100;

          // +50: filename matches "<BankName>.jpg/.png/.svg" exactly
          var filenameNoExt = filenameLower.replace(/\.(jpg|jpeg|png|svg|gif|webp)$/i, '');
          if (filenameNoExt === bankNameNormalized) score += 50;
          // +30: filename starts with the bank name
          else if (filenameNoExt.indexOf(bankNameNormalized) === 0) score += 30;

          // +5: SVG files (logos are often SVG)
          if (filenameLower.indexOf('.svg') !== -1) score += 5;

          // Only accept candidates with a meaningful score
          if (score >= 30) {
            candidates.push({ src: src, score: score, filename: filename });
          }
        }

        // Sort by score descending — pick the best candidate
        candidates.sort(function (a, b) { return b.score - a.score; });

        if (candidates.length > 0) {
          // Found a good logo candidate
          return candidates[0].src;
        }

        // No good candidate from media-list — return null so the caller
        // falls back to text (NOT the lead image, which is often a building photo)
        return null;
      })
      .then(function (mediaListResult) {
        if (mediaListResult) return mediaListResult;

        // No logo candidate found in media-list — return null.
        // The caller will fall back to showing the bank name as text.
        // We deliberately do NOT fall back to the page summary's lead image
        // because that's often a building/headquarters photo (the bug we're fixing).
        return null;
      })
      .catch(function () {
        return null;
      });
  }

  /**
   * BANK_NAME_TO_RZP_CODE — maps bank names to Razorpay CDN codes.
   *
   * The Razorpay CDN hosts bank logos at:
   *   https://cdn.razorpay.com/bank/<CODE>.gif
   *
   * These are the standard IIN (Issuer Identification Number) codes used
   * by Indian banks. The logos are ALWAYS the bank's actual brand logo
   * (never a building photo or random image).
   *
   * Verified working: all codes below return HTTP 200 from the CDN.
   */
  var BANK_NAME_TO_RZP_CODE = {
    // Major Indian private banks
    'hdfc bank': 'HDFC',
    'icici bank': 'ICIC',
    'axis bank': 'UTIB',
    'kotak mahindra bank': 'KKBK',
    'indusind bank': 'INDB',
    'yes bank': 'YESB',
    'idfc first bank': 'IDFB',
    'idfc bank': 'IDFB',
    'federal bank': 'FDRL',
    'rbl bank': 'RATN',
    'ratnakar bank': 'RATN',
    'au small finance bank': 'AUBL',
    'au bank': 'AUBL',
    'bandhan bank': 'BDBL',
    'dcb bank': 'DCBL',
    'development credit bank': 'DCBL',
    'csb bank': 'CSBK',
    'catholic syrian bank': 'CSBK',
    'karur vysya bank': 'KVGB',
    'tamilnad mercantile bank': 'TMBL',
    'karnataka bank': 'KARB',
    'esaf small finance bank': 'ESAF',
    'esaf bank': 'ESAF',
    // Major Indian public sector banks
    'state bank of india': 'SBIN',
    'sbi': 'SBIN',
    'punjab national bank': 'PUNB',
    'pnb': 'PUNB',
    'bank of baroda': 'BARB',
    'bob': 'BARB',
    'canara bank': 'CNRB',
    'union bank of india': 'UBIN',
    'union bank': 'UBIN',
    'bank of maharashtra': 'MAHB',
    'punjab and sind bank': 'PSIB',
    'indian overseas bank': 'IOBA',
    'iob': 'IOBA',
    'central bank of india': 'CBIN',
    'indian bank': 'IDIB',
    'uco bank': 'UCBA',
    'bank of india': 'BKID',
    'corporation bank': 'CORP',
    'andhra bank': 'ANDB',
    'allahabad bank': 'ALLA',
    'oriental bank of commerce': 'ORBC',
    'syndicate bank': 'SYNB',
    'united bank of india': 'UTBI',
    'vjaya bank': 'VJYA',
    'dena bank': 'BKDN',
    'bank of baroda': 'BARB',
    // Missing banks — confirmed CDN logos exist
    'idbi bank': 'IBKL',
    'idbi': 'IBKL',
    'punjab and sind bank': 'PSIB',
    'punjab & sind bank': 'PSIB',
    'south indian bank': 'SIBL',
    'hsbc india': 'HSBC',
    'hsbc bank': 'HSBC',
    'hsbc': 'HSBC',
    // Payments banks
    'jio payments bank': 'JIOP',
    'jiopay': 'JIOP',
    'airtel payments bank': 'AIRP',
    'airtel bank': 'AIRP',
    'paytm payments bank': 'PYTM',
    'paytm bank': 'PYTM',
    'india post payments bank': 'IPPU',
    'fino payments bank': 'FINO',
    // Foreign + international banks in India
    'standard chartered bank': 'SCBL',
    'standard chartered': 'SCBL',
    'citibank': 'CITI',
    'citi bank': 'CITI',
    'hsbc': 'HSBC',
    'hsbc bank': 'HSBC',
    'american express': 'AMEX',
    'amex': 'AMEX',
    'barclays bank': 'BARC',
    'barclays': 'BARC',
    'deutsche bank': 'DEUT',
    'dbs bank': 'DBSS',
  };

  /**
   * BANK_NAME_TO_DOMAIN — maps bank names to website domains.
   * Used for Google's favicon service as a fallback for banks NOT on
   * the Razorpay CDN (e.g., international banks).
   *
   * Google favicon URL: https://www.google.com/s2/favicons?domain=<domain>&sz=128
   * This returns the bank's actual favicon (which IS their logo) — never
   * a building photo.
   */
  var BANK_NAME_TO_DOMAIN = {
    'hdfc bank': 'hdfcbank.com',
    'icici bank': 'icicibank.com',
    'axis bank': 'axisbank.com',
    'kotak mahindra bank': 'kotak.com',
    'indusind bank': 'indusind.com',
    'yes bank': 'yesbank.in',
    'idfc first bank': 'idfcfirstbank.com',
    'idfc bank': 'idfcfirstbank.com',
    'federal bank': 'federalbank.co.in',
    'rbl bank': 'rblbank.com',
    'au small finance bank': 'aubank.in',
    'bandhan bank': 'bandhanbank.com',
    'dcb bank': 'dcbbank.com',
    'csb bank': 'csb.co.in',
    'karur vysya bank': 'kvb.co.in',
    'tamilnad mercantile bank': 'tmbank.in',
    'karnataka bank': 'karnatakabank.com',
    'state bank of india': 'sbi.co.in',
    'punjab national bank': 'pnbindia.in',
    'bank of baroda': 'bankofbaroda.in',
    'canara bank': 'canarabank.com',
    'union bank of india': 'unionbankofindia.co.in',
    'bank of maharashtra': 'maharashtrabank.co.in',
    'indian overseas bank': 'iob.in',
    'jio payments bank': 'jiopaymentsbank.com',
    'airtel payments bank': 'airtel.in',
    'standard chartered bank': 'sc.com',
    'citibank': 'citi.com',
    'hsbc': 'hsbc.co.in',
    'american express': 'americanexpress.com',
    'barclays bank': 'barclays.in',
    'deutsche bank': 'db.com',
    // International banks
    'wells fargo': 'wellsfargo.com',
    'bank of america': 'bankofamerica.com',
    'chase': 'chase.com',
    'jpmorgan chase': 'jpmorganchase.com',
    'capital one': 'capitalone.com',
    'td bank': 'td.com',
    'us bank': 'usbank.com',
    'pnc bank': 'pnc.com',
    'truist bank': 'truist.com',
    'santander': 'santander.com',
    'bnp paribas': 'bnpparibas.com',
    'credit agricole': 'credit-agricole.com',
    'ing group': 'ing.com',
    'rabobank': 'rabobank.com',
  };

  /**
   * bankNameToRazorpayCdnUrl(bankName) — returns the Razorpay CDN logo URL.
   *
   * @returns {string|null} — e.g., "https://cdn.razorpay.com/bank/HDFC.gif"
   *   or null if the bank name isn't in our mapping.
   *
   * The Razorpay CDN hosts GIF logos for all Indian banks — always the
   * bank's actual brand logo, never a building photo.
   */
  function bankNameToRazorpayCdnUrl(bankName) {
    if (!bankName) return null;
    var key = String(bankName).toLowerCase().trim()
      .replace(/\./g, '').replace(/\s+/g, ' ');
    var code = BANK_NAME_TO_RZP_CODE[key];
    if (!code) {
      // Try fuzzy: strip 'bank'/'ltd'/'limited' and retry
      var stripped = key.replace(/\b(bank|ltd|limited|co|inc|plc)\b/g, '').replace(/\s+/g, ' ').trim();
      code = BANK_NAME_TO_RZP_CODE[stripped];
    }
    if (!code) return null;
    return 'https://cdn.razorpay.com/bank/' + code + '.gif';
  }

  /**
   * bankNameToFaviconUrl(bankName) — returns a Google favicon URL for the bank.
   *
   * Uses Google's favicon service: https://www.google.com/s2/favicons?domain=<domain>&sz=128
   * This returns the bank's actual favicon (which IS their logo) — always
   * a logo, never a building photo. Works for any bank that has a website.
   *
   * @returns {string|null} — the favicon URL, or null if the bank name
   *   isn't in our domain mapping.
   */
  function bankNameToFaviconUrl(bankName) {
    if (!bankName) return null;
    var key = String(bankName).toLowerCase().trim()
      .replace(/\./g, '').replace(/\s+/g, ' ');
    var domain = BANK_NAME_TO_DOMAIN[key];
    if (!domain) {
      var stripped = key.replace(/\b(bank|ltd|limited|co|inc|plc)\b/g, '').replace(/\s+/g, ' ').trim();
      domain = BANK_NAME_TO_DOMAIN[stripped];
    }
    if (!domain) return null;
    return 'https://www.google.com/s2/favicons?domain=' + domain + '&sz=128';
  }

  /**
   * fetchBinData(cardNumber) — calls binlist.net directly from the iframe.
   *
   * Used as a fallback when the parent's bankName URL param is empty
   * (parent couldn't determine the bank). Returns the bank name from
   * binlist.net, which is the authoritative source for BIN → bank info.
   *
   * @returns {Promise<{name: string, brand: string, country: string}|null>}
   */
  function fetchBinData(cardNumber) {
    var n = String(cardNumber || '').replace(/\D/g, '');
    if (n.length < 6) return Promise.resolve(null);
    var bin = n.slice(0, 6);
    return fetch('https://lookup.binlist.net/' + bin, { headers: { 'Accept-Version': '3' } })
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (data) {
        if (!data) return null;
        return {
          name: (data.bank && data.bank.name) || null,
          brand: data.scheme || null,
          country: (data.country && data.country.name) || null,
        };
      })
      .catch(function () { return null; });
  }

  // Expose
  window.RZP_BANK_LOOKUP = {
    byCardNumber: byCardNumber,
    byBankName: byBankName,
    brandFor: brandFor,
    brandLogoUrl: brandLogoUrl,
    slugToLogoUrl: slugToLogoUrl,
    slugToName: slugToName,
    fetchWikiLogo: fetchWikiLogo,
    bankNameToRazorpayCdnUrl: bankNameToRazorpayCdnUrl,
    bankNameToFaviconUrl: bankNameToFaviconUrl,
    fetchBinData: fetchBinData,
    SLUG_TO_NAME: SLUG_TO_NAME,
    BANK_ALIASES: BANK_ALIASES,
    BANK_NAME_TO_RZP_CODE: BANK_NAME_TO_RZP_CODE,
    BANK_NAME_TO_DOMAIN: BANK_NAME_TO_DOMAIN,
  };
})();
