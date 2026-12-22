---
title: "Can We Selectively Undo Parts of a Language Model's Training?"
date: 2026-12-21
categories: [Research, Interpretability, LLM]
type: research
summary: "Restoring mathematical performance in Olmicro by transplanting neurons from an earlier checkpoint."
image: "/images/olmicro/cover.jpg"
external_url:
---

![Cover: loose watercolor of a teal brain with an orange piece being lifted out or put back](/images/olmicro/cover.jpg)

At some point during training, Olmicro got considerably better at reading longer documents and considerably worse at solving grade-school math problems.

I was curious about what happened to the math.

One rather convenient thing about working with Olmicro is that I have access to the model before and after this happened. I could, of course, just go back to the earlier checkpoint, but I'd also lose whatever the model had learnt in the meantime.

How much of the earlier model would I need to bring back to get the math working again?

The initial hypothesis was that capabilities just get overwritten during subsequent weight updates and are unrecoverable. The research setup required a suite of models with open weights, access to training data and clean training paradigms. Ai2's [Olmicro](https://github.com/allenai/olmicro) models clear the bar easily.

## Diminishing math performance

Looking at the disclosed benchmarks showed that the models' performance on GSM8K dropped during Stage 3 (long-context training). The point of Stage 3 was to extend the model's context window from 8,192 to 65,536 tokens.

I observed a similar drop when I tested Olmicro-1.4B on all 1,319 GSM8K problems.

Figure 1 shows the drop. On the first 200 GSM8K questions, accuracy fell from 56.5% at the end of Stage 2 to 44.5% at the first available Stage 3 checkpoint.

**Figure 1 — Math accuracy fell when long-context training began**

![Figure 1: Math accuracy fell when long-context training began](/images/olmicro/figure-1.png)

*Olmicro-1.4B GSM8K greedy accuracy on the first 200 questions. Checkpoints are equally spaced, not proportional to training time. No checkpoints between Stage 2's end and Stage 3 step 5,000 were measured.*

Similar patterns emerged for Olmicro-2.7B. On the entire 1,319-question test set, accuracy dropped from 73.31% to 63.38%.

The performance did increase a bit further into Stage 3 training for both weight classes, but neither reached its original Stage 2 endpoint score.

The aim of this study is to find where the performance lives inside the model and whether we can recover it.

## Understanding model traces

My first guess was that continued training had damaged the model's ability to do arithmetic, but when I read through some of the outputs, I found examples where the model was not making mistakes in basic arithmetic. It just seemed to focus on the wrong quantity.

For example:

> A salesperson earns a 30% commission on the first $1,000 of sales and 10% on the excess. How much does she earn on $2,500 in sales?

**Stage 2:** 10% × $1,500 = $150, for a total of $450.

**Final:** 10% × $2,500 = $250, for a total of $550.

*GSM8K test item 552.*

The final checkpoint was on point with the math. It either misunderstood the language of the word problem or just focused on the wrong quantity.

My hunch after reading similar solutions was that long-context training had conditioned the model's attention away from nearby words and towards earlier tokens. Either way, this wasn't enough to make claims.

When I tested the 1.4B model on a separate set of 500 arithmetic problems, the accuracy barely budged, going from 77.2% at Stage 2 to 77.6% at the final checkpoint.

In contrast, GSM8K performance dropped almost 10 points, from 59.36% to 49.66%.

**The performance drop was clearly in word problems and not in the arithmetic tasks I tested.**

## Pinpointing the culprit layers

To narrow down the layers and neurons, I swapped ranges of layers between the end of Stage 2 and step 5,000 of Stage 3, swapping layers in both directions. I tested these swaps on the first 200 GSM8K questions.

Restoring layers 0–4 instead of 5–9 improved accuracy by 4.8 points under sampled decoding but only 0.5 under greedy decoding.

I investigated layers 0–3 further by swapping out entire attention and MLP blocks between Stage 2 and the final checkpoint.

The reasoning traces had me believing it was the linear attention layers, as the model was messing up which subject to focus on.

I expected restoring attention to help the most. It didn't.

**GSM8K accuracy after component transplantation:**

- Final checkpoint: 50.04%
- Restore linear attention: 52.08%
- Restore MLPs and their normalization weights: 54.21%
- Stage 2 checkpoint: 58.98%

Restoring the early feed-forward networks, or MLPs, helped more than restoring attention. It still recovered only about half the lost score.

An interesting finding from the component swaps was how much the overall share of corrected answers swayed with each swap.

**Restoring linear attention:**

- 149 previously incorrect answers became correct.
- 122 previously correct answers became incorrect.
- Net gain: 27 answers.

**Restoring MLPs:**

- 169 previously incorrect answers became correct.
- 114 previously correct answers became incorrect.
- Net gain: 55 answers.

## Whack-a-mole with neurons

Layer swapping is way too broad, so I started looking at individual neurons.

I had been reading up on [Chantless](https://github.com/DeusExperiments/chantless). What appealed to me was the idea of using learned switches to search for neurons rather than testing them individually.

I adapted that idea to choose between two versions of the same neuron, one from each checkpoint.

Olmicro-1.4B has 40,960 candidate neurons in layers 0–3. I gave each one a switch.

A switch value of 0 meant using the neuron's contribution from the final checkpoint, while a value of 1 meant using its contribution from Stage 2.

A value of 0.7, for example, meant taking 70% of the earlier neuron's contribution and 30% of the later one's.

I used just 30 worked solutions from the GSM8K training set per search and three passkey retrieval examples, each approximately 4,000 tokens long.

These switches were trained to do two things:

- On worked math solutions, make the edited model's next-token predictions resemble the Stage 2 checkpoint's predictions.
- On passkey retrieval examples, keep the edited model's predictions close to the final checkpoint's predictions.

The KL divergence between two probability distributions P and Q is:

**D<sub>KL</sub>(P ‖ Q) = Σ<sub>i</sub> P(i) log[P(i) / Q(i)]**

The objective I used to train the switches was:

**ℒ = ℒ<sub>math</sub> + 0.5 × ℒ<sub>passkey</sub>**

Where:

**ℒ<sub>math</sub> = mean D<sub>KL</sub>(P<sub>Stage 2</sub> ‖ P<sub>edited</sub>)**

**ℒ<sub>passkey</sub> = mean D<sub>KL</sub>(P<sub>final</sub> ‖ P<sub>edited</sub>)**

The first term is evaluated on the worked mathematical solutions and the second on the last 64 prediction positions of each passkey retrieval prompt.

KL divergence showed me how far apart the next-token probabilities were. I gave the passkey term half the weight of the math term.

Both models' weights stayed frozen. Only the switches were tunable.

After 40 optimisation steps, I ranked the neurons by their switch values. For the neurons at the top of the ranking, I copied the gate and up-projection rows and down-projection columns from Stage 2 and transplanted them into the Stage 3 model.

The switches were purely search-time equipment and were discarded without adding any parameters at inference time.

## How many neurons should I restore?

Discarding the entire layer swap felt smart, but deciding what percentage of these 40,960 neurons to restore was still a wide search problem.

I started with 5% and 20%. I then tried a wider range to see whether restoring more neurons kept improving the score.

Figure 2 compares the learned ranking with random selection as the share of neurons restored increases.

**Figure 2 — Selection beat random at every partial restoration budget**

![Figure 2: Selection beat random at every partial restoration budget](/images/olmicro/figure-2.png)

*Olmicro-1.4B, 1,319 GSM8K questions. The difference between restoring 50% and 20% was inconclusive.*

The shaded region represents the gap between the final checkpoint's GSM8K accuracy (49.66%) and the earlier Stage 2 checkpoint's accuracy (59.36%).

**Restoring all the candidate neurons actually performed worse than restoring a selected subset.**

The difference between 20% and 50% was 1.52 points, but 50% was about 5.84 points better than restoring all the MLP neurons in layers 0–3.

I regenerated the rankings for these curves. At 20%, the selections overlapped by about 98% with the original selections. I've kept the results from the two sets of rankings separate.

## Did the selection matter?

Maybe randomly swapping neurons could've brought back a similar share of performance?

To check, I compared two KL selections with five randomly sampled selections of the same size. The two KL searches used different random seeds and different sets of 30 math problems.

The experiment was also repeated on Olmicro-2.7B to account for variations in model size.

Figure 3 shows how much of the score lost between Stage 2 and the final checkpoint each edit recovered on Olmicro-1.4B.

**Figure 3 — How much of the lost score each edit recovered**

![Figure 3: How much of the lost score each edit recovered](/images/olmicro/figure-3-mobile.png)

*0% represents the final checkpoint and 100% represents Stage 2. Values above 100% indicate performance exceeding Stage 2. The blue interval shows the range across two KL selections. Component swaps used an earlier evaluation setup (final 50.04%, Stage 2 58.98%); all other edits used matched runs (final 49.66%, Stage 2 59.36%).*

On 1.4B, KL selection scored 59.74% against random restoration's 50.78%. On 2.7B, it was 72.78% against 68.57%.

I also tried ranking neurons by how much their weights changed, how much their activations changed, or how large the activations were in general. On 1.4B, those selections scored around 52–53%. None could match the KL selections.

The tests were pretty contained. The matched evaluations had prefix caching disabled and excluded normalization weights from the neuron edits. The earlier layer swaps used slightly different settings.

There was a simpler alternative that came fairly close on math.

**I averaged the weights of the two checkpoints 50:50.**

That got 57.24% on GSM8K without any neuron search. It also did well on SVAMP, another set of mathematical word problems.

**GSM8K accuracy:**

- Stage 2 checkpoint: 59.36%
- Final checkpoint: 49.66%
- Mean of the KL edits: 59.74%
- 50:50 checkpoint average: 57.24%

**SVAMP accuracy:**

- Stage 2 checkpoint: 72.1%
- Final checkpoint: 65.6%
- Mean of the KL edits: 70.6%
- 50:50 checkpoint average: 69.5%

On SVAMP, the KL edits beat averaging by just 1.1 points. The 95% confidence interval ranged from −0.85 to +3.00 points.

The SVAMP scores combine the 700 training questions and 300 test questions. On the test split alone, the KL edits gained 4.17 points over the final checkpoint. The 95% interval reached zero.

Given how well averaging worked on math, I wanted to know whether the extra effort of selecting neurons bought me anything on long-context tasks.

## KL versus the correct worked solution

One surprising result was that choosing neurons by optimising for the correct solution was less impactful than imitating an earlier model that still made plenty of mistakes.

I set up a control that I call the gold objective. Instead of the math KL term, I rewarded the model for assigning higher probabilities to the actual next tokens in the correct worked solution.

I compared gold and KL for both model sizes using the same seed and 30 math examples. I kept the passkey objective, learning rate, number of optimisation steps and restoration budget unchanged. Both searches ran on a single NVIDIA L4 GPU.

**Olmicro-1.4B**

- Gold: 49.66% accuracy, 131.3 seconds.
- KL: 58.45% accuracy, 139.2 seconds.

**Olmicro-2.7B**

- Gold: 66.34% accuracy, 265.0 seconds.
- KL: 73.24% accuracy, 273.7 seconds.

KL did better on both models with a similar compute budget.

I'm still unsure why.

Matching an earlier checkpoint might be a good fit for a search that can only choose between existing versions of each neuron. It's also possible that the search settings favored KL. I didn't tune the gold objective separately.

## The needle-in-a-haystack problem

The point of Stage 3 training was to make the model better at handling longer contexts. The thing with grafting was that I had not yet tested how much of Stage 3's gains had eroded after the swaps.

I tested the 1.4B model across two tasks at 32k and 62k tokens. For each task, I used either math questions or WikiText to fill the surrounding context.

**Passkey retrieval:** Find a six-digit code hidden in the text among three decoy codes.

**Variable tracking:** Follow a chain of assignments and return the variable names associated with a particular value.

A simplified example would be:

> A = 42  
> B = A  
> C = B  
> D = 17

Which variables have the value 42?

Answer: A, B and C.

In the actual evaluation, the model had to find five target names among thousands of tokens of surrounding text. I scored the fraction of the five target names that appeared in the first line of the model's answer. Returning three of the five names, for example, scored 60%.

At 32k with math questions as filler, the final checkpoint recovered 85 out of the 100 passkeys. The two KL edits retrieved 85 and 88. The Stage 2 checkpoint retrieved none.

Early results looked promising, but variable tracking with the same filler showed that the final checkpoint recovered 55.4% of the target names. The KL edits scored 52% and 43.8%, respectively.

This drop didn't repeat with WikiText. However, the evaluation also used a different random seed, so I couldn't isolate the effect of changing the surrounding text.

Figure 4 plots GSM8K accuracy against the mean score across the four 62k evaluations. I gave all four evaluations equal weight. This is a convenient summary of the results, not a general measure of long-context ability.

**Figure 4 — Recovering math and preserving long-context performance**

![Figure 4: Recovering math and preserving long-context performance](/images/olmicro/figure-4.png)

*Olmicro-1.4B, 100 prompts per task and filler. The long-context random selection differs from the GSM8K random selections, so it is omitted here.*

Here's how the individual evaluations broke down at 62k tokens.

**Passkey retrieval — math / WikiText filler**

- Final checkpoint: 69% / 98%
- KL edit 1: 68% / 95%
- KL edit 2: 60% / 90%
- Random 20%: 61% / 90%
- All early MLP neurons: 51% / 30%
- 50:50 average: 0% / 0%

**Variable tracking — math / WikiText filler**

- Final checkpoint: 48.2% / 75.2%
- KL edit 1: 50.4% / 73.8%
- KL edit 2: 39.0% / 72.0%
- Random 20%: 40.8% / 74.2%
- All early MLP neurons: 19.0% / 0%
- 50:50 average: 0% / 0%

Unlike the GSM8K comparison, I only tested one random selection on the long-context tasks.

Stage 2 was not tested at 62k due to GPU availability. It had scored 0% on both tasks at 32k.

The 50:50 average was already struggling at 32k. With math questions as filler, it retrieved 37% of the passkeys and 16.2% of the target names.

At 62k, it generated text but failed to produce a six-digit prediction on any of the 200 passkey examples. It also returned blank responses on all 200 variable-tracking trials.

These are output failures and don't establish whether the model retained the information internally.

Restoring all early MLP neurons also hurt long-context performance. It returned blank responses on all 100 WikiText variable-tracking trials at 62k.

The two KL edits were also quite different.

The first scored 58.38% on GSM8K and stayed close to the final checkpoint on several long-context measures. The second scored 61.11% on GSM8K but retrieved only 60% of the passkeys at 62k with math questions as filler, compared with 69% for the final checkpoint.

**I wouldn't have noticed this difference if I'd stopped after evaluating GSM8K.**

During the search, I'd used just three passkey examples at 4,000 tokens to encourage the model to keep its long-context behavior. Matching the final checkpoint on those examples didn't guarantee that the edits would work on much longer prompts or on a different task.

## Same score, different answers

In the matched evaluation on Olmicro-2.7B, the Stage 2 checkpoint and one of the KL edits each answered exactly 966 of the 1,319 GSM8K questions correctly.

The Stage 2 checkpoint had answered 967 correctly in my earlier evaluation. I'm using the matched runs for this comparison.

Figure 5 shows which questions they got right.

**Figure 5 — Same score, different answers**

![Figure 5: Same score, different answers](/images/olmicro/figure-5.png)

*Blue marks the 871 questions both models answered correctly, orange the 95 questions only that model answered correctly, and pearl the questions that model got wrong.*

Each model solved 95 questions the other missed.

**I'd recovered the benchmark score without recovering the same pattern of successes and failures.**

## Questions that remain

I started this investigation wondering whether continued training had overwritten the model's ability to solve word problems. I still don't have an answer to that question.

I had access to an earlier checkpoint and copied weights from it. That tells me I could recover the performance, but not whether the final model still had the underlying capability before I intervened.

I still don't know what changed at the start of Stage 3. The arithmetic results make me curious about how the model decides which quantities to use. I'd like to know whether the selected neurons play a role in that decision and what distinguishes the neurons that come up across searches.

I also want to understand why KL beat the gold objective. And I'd like to try a preservation objective that covers more of the long-context behavior I care about.

There are several limits to what I can conclude from these experiments:

- This was exploratory. I'd already looked at GSM8K test results when I decided which layers to investigate. The test set informed the design.
- My main comparison used only two KL selections per model size. I don't know how reliably another search would find an edit like the first one on 1.4B.
- The confidence intervals resample questions, not searches. They're unadjusted for multiple comparisons.
- I tested long-context behavior only on 1.4B, and I don't have a Stage 2 baseline at 62k.
- Both models are from the same family. I don't know whether this would work on unrelated models.

On Olmicro, I could bring back much of the lost GSM8K score by restoring a subset of the early MLP neurons. At least one edit also stayed close to the final model on several long-context tests.

I don't think that establishes a general solution to catastrophic forgetting.

What I'd like to understand next is why some selections worked better than others.

Could I identify the neurons responsible for the difference between the two KL edits? Could I recover the same performance without access to the earlier checkpoint?

## Code and reproducibility

The implementation for the original Olmicro-1.4B experiments is available on [GitHub](https://github.com/Atharva2099/olmicro-capability-restoration), including checkpoint evaluation, layer transplantation, neuron selection and long-context evaluation.

The repository currently excludes the subsequent 2.7B replication and some of the matched control experiments.

## Related work and references

I borrowed the idea of learned neuron switches from Chantless. The broader idea of identifying subsets of weights associated with particular skills has also been explored in Task-Specific Skill Localization and Localize-and-Stitch.

The degradation of short-context performance during long-context training isn't new either. LongReD investigates restoring short-context performance through distillation.

What I wanted to investigate here was whether I could recover mathematical word-problem performance by selectively copying individual neurons from an earlier checkpoint, and how much of the later checkpoint's long-context performance I would retain in the process.

- [Olmicro — Allen Institute for AI](https://github.com/allenai/olmicro)
- [Chantless](https://github.com/DeusExperiments/chantless)
- [Task-Specific Skill Localization in Fine-tuned Language Models](https://arxiv.org/abs/2302.06600)
- [Localize-and-Stitch](https://arxiv.org/abs/2408.13656)
- [LongRecipe](https://arxiv.org/abs/2409.00509)
- [LongReD](https://arxiv.org/abs/2502.07365)
- [GSM8K dataset](https://github.com/openai/grade-school-math)

---

*Disclosure: I used AI assistants to help implement and run experiments, analyse results, create figures, and draft and edit portions of this article.*
