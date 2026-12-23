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
  title?: string
  text?: string
}

const checked = '2026-12-23'

export const suggestions = {
  epfReturn: {
    label: 'EPF return', value: '5.5', checked, review: '2027-03-15',
    lookFor: 'EPF dividend for 2026, usually declared in February or March',
    sources: ['https://www.thestar.com.my/news/nation/2026/02/28/epf-declares-615-dividend-for-conventional-savings-for-2025'],
    title: 'Why 5.5% for EPF?',
    text: 'EPF paid 5.35% to 6.3% a year from 2021 to 2025, about 5.9% on average. 5.5% is a little lower, to be cautious. Future dividends aren’t guaranteed.',
  },
  asbReturn: {
    label: 'ASB return', value: '5', checked, review: '2027-12-31',
    lookFor: 'ASB payout for 2027, usually declared in December',
    sources: ['https://rates.my/asb'],
    title: 'Why 5% for ASB?',
    text: 'ASB paid 5.1% to 6% a year from 2022 to 2026, about 5.6% on average. 5% is a little lower, to be cautious. Future payouts aren’t guaranteed.',
  },
  tabungHajiReturn: {
    label: 'Tabung Haji return', value: '3.1', checked, review: '2027-04-01',
    lookFor: 'Tabung Haji profit distribution for 2026, declared in March in the past',
    sources: [
      'https://www.tabunghaji.gov.my/en/savings/general-info/data-statistics',
      'https://www.freemalaysiatoday.com/category/nation/2026/08/01/tabung-haji-says-profit-distribution-reformed-since-2022',
    ],
    title: 'Why 3.1% for Tabung Haji?',
    text: 'Tabung Haji paid 3.1% to 3.5% a year from 2021 to 2025, about 3.2% on average. 3.1% is the lowest of those years, to be cautious. Future payouts aren’t guaranteed.',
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
    text: 'Usually 11%.',
  },
  employerEpfRate: {
    label: 'EPF employer contribution', value: '13', checked, review: '2027-11-01',
    lookFor: 'Changes to the rates or the RM 5,000 limit in the yearly Budget, usually in October',
    sources: ['https://www.malaysia.gov.my/en/personas/young-workers/hak-dan-manfaat-pekerja/epf-contribution-as-employees-rights'],
    text: 'Usually 13%, or 12% if you earn over RM 5,000.',
  },
  retirementAge: {
    label: 'Retirement age', value: '55', checked, review: '2027-11-01',
    lookFor: 'Changes to the EPF full withdrawal age or the minimum retirement age',
    sources: ['https://www.stashaway.my/r/complete-guide-epf-withdrawal'],
    title: 'Why 55?',
    text: 'You can withdraw all your EPF savings at 55. Most employers must let you work until 60, so enter a later age if you plan to.',
  },
  inflationRate: {
    label: 'Inflation', value: '2.5', checked, review: '2027-02-15',
    lookFor: 'Inflation for 2026, published by the Department of Statistics in January',
    sources: ['https://www.focus-economics.com/country-indicator/Malaysia/inflation/', 'https://www.worlddata.info/asia/malaysia/inflation-rates.php'],
    title: 'Why 2.5%?',
    text: 'Prices in Malaysia rose about 2% a year over the ten years to 2024, and 2.9% a year since 1960. 2.5% is in between.',
  },
  passiveIncomeRate: {
    label: 'Passive income rate', value: '4', checked, review: '2027-12-31',
    lookFor: 'Withdrawal guidance in the latest EPF Belanjawanku guide',
    sources: ['https://www.malaymail.com/news/malaysia/2024/12/17/how-much-do-malaysians-need-to-retire-comfortably-heres-a-complete-guide/159854'],
    title: 'Why 4%?',
    text: 'EPF’s spending guide suggests 4%, and it suits savings mostly in EPF or ASB. Try 3.5% for a mix of a few investment instruments. A higher rate makes your results look better, but your money may run out sooner.',
  },
} satisfies Record<string, Suggestion>
