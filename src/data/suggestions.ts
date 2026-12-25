import type { Words } from '../language'

/**
 * Every suggested value that real-world changes can make out of date.
 * Run `npm run suggestions` to see which are due. To update one, check the source, then change
 * `value`, `text`, `checked` and `review` together. Records already saved keep their own values.
 */
export interface Suggestion {
  label: string
  /** As typed in a form, so rates are percentages. */
  value: string
  /** Date the value was last compared with a source, or null if it never was. */
  checked: string | null
  /** Date to check again, soon after new figures usually come out. */
  review: string
  /** What to look for. */
  lookFor: string
  sources: string[]
  /** Shown in the app to explain the value. */
  title?: Words
  text?: Words
}

const checked = '2026-12-23'

export const suggestions = {
  epfReturn: {
    label: 'EPF return', value: '5.5', checked, review: '2027-03-15',
    lookFor: 'EPF dividend for 2026, usually declared in February or March',
    sources: ['https://www.thestar.com.my/news/nation/2026/02/28/epf-declares-615-dividend-for-conventional-savings-for-2025'],
    title: { en: 'Why 5.5% for EPF?', ms: 'Kenapa 5.5% untuk KWSP?' },
    text: {
      en: 'EPF paid 5.35% to 6.3% a year from 2021 to 2025, about 5.9% on average. 5.5% is a little lower, to be cautious. Future dividends aren’t guaranteed.',
      ms: 'KWSP membayar 5.35% hingga 6.3% setahun dari 2021 hingga 2025, purata kira-kira 5.9%. 5.5% rendah sedikit, sebagai langkah berhati-hati. Dividen akan datang tidak dijamin.',
    },
  },
  asbReturn: {
    label: 'ASB return', value: '5', checked, review: '2027-12-31',
    lookFor: 'ASB payout for 2027, usually declared in December',
    sources: ['https://rates.my/asb'],
    title: { en: 'Why 5% for ASB?', ms: 'Kenapa 5% untuk ASB?' },
    text: {
      en: 'ASB paid 5.1% to 6% a year from 2022 to 2026, about 5.6% on average. 5% is a little lower, to be cautious. Future payouts aren’t guaranteed.',
      ms: 'ASB membayar 5.1% hingga 6% setahun dari 2022 hingga 2026, purata kira-kira 5.6%. 5% rendah sedikit, sebagai langkah berhati-hati. Bayaran akan datang tidak dijamin.',
    },
  },
  tabungHajiReturn: {
    label: 'Tabung Haji return', value: '3.1', checked, review: '2027-04-01',
    lookFor: 'Tabung Haji profit distribution for 2026, declared in March in the past',
    sources: [
      'https://www.tabunghaji.gov.my/en/savings/general-info/data-statistics',
      'https://www.freemalaysiatoday.com/category/nation/2026/08/01/tabung-haji-says-profit-distribution-reformed-since-2022',
    ],
    title: { en: 'Why 3.1% for Tabung Haji?', ms: 'Kenapa 3.1% untuk Tabung Haji?' },
    text: {
      en: 'Tabung Haji paid 3.1% to 3.5% a year from 2021 to 2025, about 3.2% on average. 3.1% is the lowest of those years, to be cautious. Future payouts aren’t guaranteed.',
      ms: 'Tabung Haji membayar 3.1% hingga 3.5% setahun dari 2021 hingga 2025, purata kira-kira 3.2%. 3.1% ialah yang terendah dalam tempoh itu, sebagai langkah berhati-hati. Bayaran akan datang tidak dijamin.',
    },
  },
  bankReturn: {
    label: 'Bank return', value: '2', checked, review: '2027-06-30',
    lookFor: 'Standard 12-month fixed deposit rates at large banks, not promotions. They follow the Overnight Policy Rate',
    sources: ['https://www.stashaway.my/r/malaysia-fixed-deposit-rates', 'https://blog.fundingsocieties.com.my/exploring-fixed-deposit-options-in-malaysia/'],
  },
  investmentReturn: {
    label: 'Investment return', value: '6', checked, review: '2027-12-31',
    lookFor: 'Ten-year yearly returns for global and Malaysian shares, less fees. The 2026 figures came from a search summary, so confirm them on the page',
    sources: ['https://investments4.personal-banking.hsbc.com.my/srbp/public/utb/en-gb/market'],
  },
  ptptnRate: {
    label: 'PTPTN rate (flat)', value: '1', checked, review: '2027-12-31',
    lookFor: 'Changes to the PTPTN ujrah rate or how it is charged',
    sources: ['https://www.ptptn.gov.my/wp-content/uploads/2022/01/info_ptptn_2013.pdf'],
  },
  carLoanRate: {
    label: 'Car loan rate (flat)', value: '2.5', checked, review: '2027-04-15',
    lookFor: 'Whether to switch the preset to reducing balance (about 4.7%). Banks must stop offering new flat-rate car loans after 31 March 2027',
    sources: [
      'https://calculatormalaysia.com/auto/car-loan-interest-rate-malaysia/',
      'https://www.bnm.gov.my/documents/20124/40668/HP+Consumer+Guide_EN_2026.pdf',
      'https://paultan.org/2026/03/16/hire-purchase-amendment-act-2026-comes-into-force-on-june-1/',
    ],
  },
  homeLoanRate: {
    label: 'Home loan rate (reducing)', value: '4.3', checked, review: '2027-06-30',
    lookFor: 'Typical new home loan rates, which follow the Overnight Policy Rate',
    sources: ['https://malaysiaproject.com/guide-home-loan-interest-rate-malaysia-2026.html', 'https://www.superhomes.my/resources/home-loan-malaysia-2026'],
  },
  employeeEpfRate: {
    label: 'EPF employee contribution', value: '11', checked, review: '2027-11-01',
    lookFor: 'Changes announced in the yearly Budget, usually in October',
    sources: ['https://www.malaysia.gov.my/en/personas/young-workers/hak-dan-manfaat-pekerja/epf-contribution-as-employees-rights'],
    text: {
      en: 'Usually 11%.',
      ms: 'Biasanya 11%.',
    },
  },
  employerEpfRate: {
    label: 'EPF employer contribution', value: '13', checked, review: '2027-11-01',
    lookFor: 'Changes to the rates or the RM 5,000 limit in the yearly Budget, usually in October',
    sources: ['https://www.malaysia.gov.my/en/personas/young-workers/hak-dan-manfaat-pekerja/epf-contribution-as-employees-rights'],
    text: {
      en: 'Usually 13%, or 12% if you earn over RM 5,000.',
      ms: 'Biasanya 13%, atau 12% jika gaji anda melebihi RM 5,000.',
    },
  },
  retirementAge: {
    label: 'Retirement age', value: '55', checked, review: '2027-11-01',
    lookFor: 'Changes to the EPF full withdrawal age or the minimum retirement age',
    sources: ['https://www.stashaway.my/r/complete-guide-epf-withdrawal'],
    title: { en: 'Why 55?', ms: 'Kenapa 55?' },
    text: {
      en: 'You can withdraw all your EPF savings at 55. Most employers must let you work until 60, so enter a later age if you plan to.',
      ms: 'Anda boleh mengeluarkan semua simpanan KWSP pada umur 55. Kebanyakan majikan mesti membenarkan anda bekerja hingga 60, jadi masukkan umur yang lebih lewat jika itu rancangan anda.',
    },
  },
  inflationRate: {
    label: 'Inflation', value: '2.5', checked, review: '2027-02-15',
    lookFor: 'Inflation for 2026, published by the Department of Statistics in January',
    sources: ['https://www.focus-economics.com/country-indicator/Malaysia/inflation/', 'https://www.worlddata.info/asia/malaysia/inflation-rates.php'],
    title: { en: 'Why 2.5%?', ms: 'Kenapa 2.5%?' },
    text: {
      en: 'Prices in Malaysia rose about 2% a year over the ten years to 2024, and 2.9% a year since 1960. 2.5% is in between.',
      ms: 'Harga barang di Malaysia naik kira-kira 2% setahun dalam sepuluh tahun hingga 2024, dan 2.9% setahun sejak 1960. 2.5% berada di antaranya.',
    },
  },
  passiveIncomeRate: {
    label: 'Passive income rate', value: '4', checked, review: '2027-12-31',
    lookFor: 'Withdrawal guidance in the latest EPF Belanjawanku guide',
    sources: ['https://www.malaymail.com/news/malaysia/2024/12/17/how-much-do-malaysians-need-to-retire-comfortably-heres-a-complete-guide/159854'],
    title: { en: 'Why 4%?', ms: 'Kenapa 4%?' },
    text: {
      en: 'EPF’s spending guide suggests 4%, and it suits savings mostly in EPF or ASB. Try 3.5% for a mix of a few investment instruments. A higher rate makes your results look better, but your money may run out sooner.',
      ms: 'Panduan perbelanjaan KWSP mencadangkan 4%, dan ia sesuai jika kebanyakan simpanan anda dalam KWSP atau ASB. Cuba 3.5% untuk campuran beberapa jenis pelaburan. Kadar lebih tinggi menjadikan keputusan nampak lebih baik, tetapi wang anda mungkin habis lebih awal.',
    },
  },
} satisfies Record<string, Suggestion>

/** EPF's Basic Savings: the least it suggests having in Akaun Persaraan at each age. EPF raises it every January until 2030. */
export const epfBasicSavings = {
  label: 'EPF Basic Savings by age', year: 2026, checked: '2026-12-25', review: '2027-01-01',
  lookFor: 'The new table for the year. Replace `year` and all the amounts together',
  sources: ['https://www.kwsp.gov.my/en/member/savings/i-invest'],
  firstAge: 18,
  /** One amount for each age from `firstAge` to 60. */
  amounts: [
    900, 1_100, // 18, 19
    1_500, 1_900, 4_000, 6_200, 8_500, 11_000, 13_700, 16_600, 19_600, 22_900, // 20 to 29
    26_300, 30_000, 33_900, 38_100, 42_400, 47_000, 51_900, 57_000, 62_400, 68_100, // 30 to 39
    74_000, 80_200, 86_700, 93_600, 100_000, 108_000, 115_000, 124_000, 132_000, 141_000, // 40 to 49
    150_000, 160_000, 170_000, 181_000, 192_000, 203_000, 216_000, 228_000, 241_000, 255_000, // 50 to 59
    270_000, // 60
  ],
}
