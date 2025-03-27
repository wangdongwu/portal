export enum WakeUpEvent {
    waitTimeout = 10010000,
    forwardTimeout,
    click,
    voiceWakeup,
    findPerson,
    recognizePerson,
    taskRecovery,
    advert,
    preWakeUp,
    goBack
}

export enum WakeUpResult {
    RESULT_FIND_PERSON = 21001000,
    RESULT_CLICK
}
