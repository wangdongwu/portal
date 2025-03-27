export enum PreWakeUpEvent {
    waitTimeout = 20010000,
    forwardTimeout,
    click,
    voiceWakeup,
    visualWakeup,
    findPerson,
    recognizePerson,
    preWakeUpFinish
}

export enum PreWakeUpResult {
    RESULT_FIND_PERSON = 31001000,
    RESULT_CLICK
}
