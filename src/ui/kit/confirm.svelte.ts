// Ask before something that throws work away: `if (await confirm({...})) ...`

export interface Question {
  title: string;
  text: string;
  yes: string;
}

export const asking = $state<{ question: (Question & { answer: (yes: boolean) => void }) | null }>({ question: null });

export const confirm = (question: Question): Promise<boolean> =>
  new Promise((resolve) => {
    asking.question = {
      ...question,
      answer(yes) {
        asking.question = null;
        resolve(yes);
      },
    };
  });
