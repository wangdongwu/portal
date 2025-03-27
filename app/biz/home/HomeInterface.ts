/*
"templateInfo":
{"templateCode":"Card",
"titleBarType":"text",
"background":"/storage/emulated/0/moduledata/module_skill_home/module_public/home2.png",
"titleBarContent":"请前往后台配置专属首页"}
*/

export interface TemplateInfo {
    templateCode: string;
    titleBarType: string;
    background: string;
    titleBarContent: string;
    faceBackground: string;
    scenes: string;
    haveCover: boolean;
    bubbleContents: any;
    conciseContent: ConciseContent;
    lang_config: any;
}
export interface ConciseContent {
    title: string;
    image: string;
    suggestion: string;
    suggestionExt: SuggestionExt;
}
export interface SuggestionExt {
    function: string;
    title: string;
    tip: string;
    label: string;
    true: string;
    icon: string;
}
