import { PROPERTY_TYPES } from "@/lib/co-ownership-types";

export type Item =
  | { kind: "text"; label: string; name: string; type?: "date" }
  | { kind: "check"; label: string; name: string; options: string[]; multi?: boolean }
  | { kind: "heading"; label: string }
  | { kind: "code" }
  | { kind: "owners" }
  | { kind: "neighbors" };

const t = (label: string, name: string, type?: "date"): Item => ({ kind: "text", label, name, type });
const c = (label: string, name: string, options: string, multi = false): Item =>
  ({ kind: "check", label, name, options: options.split("|"), multi });
const h = (label: string): Item => ({ kind: "heading", label });

export const sections: { id: string; title: string; items: Item[] }[] = [
  {
    id: "parcel",
    title: "ក. អត្តសញ្ញាណនៃក្បាលដី",
    items: [
      h("១. លេខសម្គាល់ក្បាលដី"), { kind: "code" }, t("សន្លឹកផែនទី", "mapSheet"),
      h("២. ទីតាំងដី"), t("ខេត្ត/ក្រុង", "province"), t("ស្រុក-ខណ្ឌ", "district"), t("ឃុំ-សង្កាត់", "commune"), t("ភូមិ", "village"),
      t("ក្រុម", "group"), t("ផ្លូវលេខ", "street"), t("ឡូត៍", "lot"), t("ឈ្មោះដី", "landName"),
      c("៣. មធ្យោបាយធ្វើអត្តសញ្ញាណកម្មក្បាលដី", "method", "អ័រតូហ្វូតូ|ឧបករណ៍វាស់វែង DGPS/GNSS|ឧបករណ៍វាស់វែង|អ័រតូហ្វូតូ និង ឧបករណ៍វាស់វែង"),
      h("៤. ព័ត៌មានលំអិតនៃក្បាលដី"),
      c("៤.១ ប្រភេទដី", "landType", "សាងសង់|មិនសាងសង់"),
      c("៤.២ រូបភាពប្រើប្រាស់ដី", "landUse", "លំនៅឋាន|កសិកម្ម|ឧស្សាហកម្ម|ពាណិជ្ជកម្ម|ទេសចរណ៍|វត្ត", true),
      t("ផ្សេងៗ", "landUseOther"),
      c("៤.៣ លក្ខណៈនៃការប្រើប្រាស់", "ownership", "ឯកជន|រដ្ឋ"),
      h("៥. ព័ត៌មានលំអិតពីសំណង់"),
      c("៥.១ ប្រភេទសំណង់", "building", "ភូមិគ្រឹះ|ពាក់កណ្ដាលភូមិគ្រឹះ|រោងចក្រ|រោងសិប្បកម្ម|ផ្ទះឈើ|ផ្ទះស្លឹក|ផ្ទះល្វែង|ឃ្លាំង", true),
      t("ផ្សេងៗ", "buildingOther"), t("៥.២ ឆ្នាំសាងសង់", "builtYear"), t("៥.៣ ចំនួនជាន់", "floors"), t("៥.៤ ឈ្មោះនៃអាគារ (បើសិនជាមាន)", "buildingName"),
      c("៦. បន្ទុកលើអចលនវត្ថុ", "burden", "ផលុបភោគ|សិទ្ធិប្រើប្រាស់និងអាស្រ័យនៅ|សេវភាព|ហ៊ីប៉ូតែក|ដាក់បញ្ចាំ|ដាក់ធានា|ជួលអចិន្ត្រៃយ៍|សម្បទានដីសង្គមកិច្ច|សម្បទានអាជីវកម្ម|សម្បទានផ្សេងដែលនៅក្នុងសម្បត្តិសាធារណៈ", true),
      t("ឯកសារយោង", "burdenRef"),
      h("៧. ព្រំប្រទល់ក្បាលដី"), { kind: "neighbors" },
      t("៨. ឈ្មោះអ្នកផ្ដល់ព័ត៌មាន (ម្ចាស់ដី ឬភោគី)", "informant"),
    ],
  },
  {
    id: "owner",
    title: "ខ. អត្តសញ្ញាណនៃម្ចាស់អចលនវត្ថុ",
    items: [
      c("១. ប្រភេទទ្រព្យ", "assetType", PROPERTY_TYPES.join("|")),
      t("ផ្សេងៗ", "assetOther"),
      h("២. រូបវន្តបុគ្គល"), { kind: "owners" },
      c("៣. នីតិបុគ្គល", "entityType", "នីតិបុគ្គលសាធារណៈ|នីតិបុគ្គលឯកជន"),
      c("", "statute", "លក្ខន្តិកៈ"), t("ឈ្មោះអង្គភាព/នាមករណ៍", "entityName"),
      t("កាលបរិច្ឆេទនៃការចុះបញ្ជី", "regDate", "date"), t("លេខចុះបញ្ជី", "regNo"), t("ឯកសារយោង", "entityRef"), t("អាសយដ្ឋាន (ទីស្នាក់ការ)", "entityAddress"),
      h("៤. អ្នកតំណាង ឬអ្នកគ្រប់គ្រង"), t("ឈ្មោះ", "repName"), t("ភេទ", "repSex"), t("ឆ្នាំកំណើត", "repBirth"), t("សញ្ជាតិ", "repNationality"),
      t("លេខអត្តសញ្ញាណបណ្ណ", "repId"), t("មុខងារ", "repRole"), t("ឯកសារយោង", "repRef"),
    ],
  },
  {
    id: "rights",
    title: "គ. សិទ្ធិលើអចលនវត្ថុ",
    items: [
      h("១. ប្រភពនៃការកាន់កាប់ដី"), t("កាលបរិច្ឆេទកាន់កាប់លើកដំបូង", "firstDate"), t("ឯកសារយោង", "firstRef"),
      c("", "acquired", "ទិញ|ដូរ|សន្តតិកម្ម|អំណោយ|សម្បទានដីសង្គមកិច្ច|អំណោយពីរដ្ឋ|សេចក្ដីសម្រេចតុលាការ|ទទួលការអនុញ្ញាតពីរដ្ឋ|ផ្សេងៗ", true),
      t("កាលបរិច្ឆេទ", "acquiredDate"), t("ឯកសារយោង", "acquiredRef"),
      c("២. ស្ថានភាពផ្លូវច្បាប់", "titleStatus", "មានប័ណ្ណ|គ្មានប័ណ្ណ|កំពុងស្នើសុំ"), t("លេខប័ណ្ណ", "titleNo"),
      c("", "titleType", "ប័ណ្ណសម្គាល់សិទ្ធិកាន់កាប់ប្រើប្រាស់ដីធ្លី|ប័ណ្ណសម្គាល់សិទ្ធិកាន់កាប់អចលនវត្ថុ|ប័ណ្ណកាន់កាប់បណ្ដោះអាសន្ន|វិញ្ញាបនបត្រសម្គាល់ម្ចាស់អចលនវត្ថុ"),
      t("ផ្សេងៗ", "titleOther"),
      c("៣. ក្បាលដីទំនាស់", "dispute", "មាន|គ្មាន"),
      c("", "mediation", "សម្រុះសម្រួលបាន|សម្រុះសម្រួលមិនបាន|មិនបានសម្រុះសម្រួល"),
      h("៤. ម្ចាស់ទ្រព្យ និងសាក្សី (ស្នាមមេដៃស្ដាំលើក្រដាស)"),
      t("ប្ដី", "signHusband"), t("ប្រពន្ធ", "signWife"), t("តំណាង", "signRep"), t("សាក្សីទី១", "witness1"), t("សាក្សីទី២", "witness2"),
    ],
  },
  {
    id: "officers",
    title: "មន្ត្រីវិនិច្ឆ័យ",
    items: [
      t("មន្ត្រីវិនិច្ឆ័យ", "officer"), t("កាលបរិច្ឆេទ", "officerDate", "date"),
      t("មន្ត្រីគ្រប់គ្រងការងារតំបន់វិនិច្ឆ័យ", "manager"), t("កាលបរិច្ឆេទ", "managerDate", "date"),
    ],
  },
];
