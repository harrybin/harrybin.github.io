---
author: Harald Binkle
pubDatetime: 2026-12-21T20:00:00Z
title: "LearnOnTheRoad: Turn Travel Time into Learning Time"
postSlug: learn-on-the-road
featured: false
draft: false
tags:
  - Android
  - Android Auto
  - Microsoft Learn
  - GitHub Copilot
  - Certifications
  - Learning
  - Open Source
description: How LearnOnTheRoad turns otherwise idle travel time into an audio-first way to prepare for Microsoft certifications on a phone, in the car, or on the go.
ogImage: /assets/learn-on-the-road/content-pipeline.png
---

## Make time for learning while travelling

Preparing for a Microsoft certification takes time. The difficult part is not always understanding a topic. Often, it is finding enough uninterrupted time to work through the learning material.

But there are many moments in the day that are difficult to use for traditional studying: driving, travelling by train, walking somewhere, or simply keeping your hands busy while you commute. I wanted to use that time without forcing myself to look at a screen.

That idea became **CarLearn**, now called **[LearnOnTheRoad](https://github.com/harrybin/LearnOnTheRoad)**.

![LearnOnTheRoad logo graphic with the message to learn on the phone and keep listening while travelling](/assets/learn-on-the-road/feature-graphic-1024x500.png)

## Learning when reading is not an option

The goal of LearnOnTheRoad is simple: make technical learning content available as an audiobook-like experience. It takes learning material, for example from Microsoft Learn, and turns it into short chapters that can be followed by audio.

This makes it possible to keep preparing for a certification:

- in the car
- on a train
- while walking
- on the phone with headphones
- during other moments when reading is inconvenient

LearnOnTheRoad is not a replacement for hands-on practice. It is an additional way to revisit concepts, hear explanations, and make better use of time that would otherwise be lost.

## More than audio alone

Some technical topics are difficult to follow with audio only. Architecture diagrams, workflows, and code concepts often need a visual reference.

LearnOnTheRoad therefore combines audio with synchronized visuals. The phone displays a diagram exactly when it is explained in the chapter. Subtitles, bookmarks, a sleep timer, and adjustable playback speed make it possible to learn at a comfortable pace.

Listening progress is kept between phone and car. You can start a chapter at home, continue it on a walk, and resume in Android Auto without having to search for your previous position.

![LearnOnTheRoad library showing continue listening and a Microsoft certification course with expandable chapters](/assets/learn-on-the-road/phone-library.png)

![LearnOnTheRoad player showing a synchronized prompt diagram, chapter title, audio controls, and subtitles](/assets/learn-on-the-road/phone-player.png)

## Designed for the car, useful everywhere

Although the project started with the car in mind, LearnOnTheRoad is first and foremost an Android learning app.

On the phone, it offers the complete experience: course library, chapter player, synchronized visuals, subtitles, and bookmarks. In Android Auto, the interface is deliberately reduced. It focuses on listening and uses large, high-contrast driving visuals rather than detailed diagrams.

Courses are available offline after they have been imported. The content package format contains the audio, visuals, timing information, and source references. LearnOnTheRoad Studio can create these packages locally from learning content, while the Android app provides a focused learning and playback experience.

## How learning content is created

The content workflow starts with a source such as a Microsoft Learn module or a certification learning path. LearnOnTheRoad Studio retrieves the permitted learning material and structures it into chapters and smaller, audio-friendly sections.

![LearnOnTheRoad Studio course creation form with a Microsoft Learn URL and preparation settings](/assets/learn-on-the-road/studio-create.png)

GitHub Copilot then acts as the AI content engine for the production workflow. With the source material and references available, it helps turn the technical content into a spoken-learning script, organize the explanations, and define suitable moments for diagrams or other visuals. The sources remain traceable: generated course packages include the original unit and passage references instead of presenting the material without context.

The Studio pipeline then produces the assets needed by the app:

1. The source pages are processed into a structured course.
2. GitHub Copilot creates an audio-oriented narrative from the learning material.
3. Visual cues are placed at the points where they support the explanation.
4. Local text-to-speech turns the script into MP3 chapter audio.
5. Audio, subtitles, visuals, timings, and source references are packaged into a signed `.clpkg` file.
6. The course is transferred to the phone, imported, and played offline.

![Diagram of the LearnOnTheRoad pipeline from Microsoft Learn and GitHub Copilot to local production, a signed CLPKG course, and offline playback](/assets/learn-on-the-road/content-pipeline.png)

The goal is not to generate an answer without evidence. It is to transform openly available learning material into a format that is practical to consume while travelling. The original Microsoft Learn content remains the source, and hands-on exercises still need to happen in a proper learning or development environment.

LearnOnTheRoad Studio runs the production pipeline locally on the PC. GitHub Copilot is the remote AI service involved in content creation; playback on the Android phone does not require an active network connection after the course has been imported.

## An open project that grew from a personal need

LearnOnTheRoad was born from my own certification preparation, and it continues to grow in that direction. The project currently consists of an Android app, an optional Android Auto experience, a Windows Studio for creating learning packages, and integrations for automating parts of the workflow.

The source code is available on GitHub under the MIT license. If you are interested in audio-first learning, Android development, local content pipelines, or agent-assisted workflows, feel free to take a look at the [LearnOnTheRoad repository](https://github.com/harrybin/LearnOnTheRoad).

## Help me test LearnOnTheRoad on Google Play

The next step is the Google Play closed testing phase. For that, I am looking for **12 volunteers** who are willing to join the test group, install the app, and keep it installed for **14 days** while trying it in everyday situations.

You do not need to be a Microsoft certification expert. I would especially value feedback on:

- the installation and first-run experience
- playback and progress tracking
- learning on a phone or with headphones
- Android Auto, if available to you
- what makes a course easy—or difficult—to follow by audio

If you would like to take part, please **send me a private message on [LinkedIn](https://www.linkedin.com/in/harald-binkle/)**. I will then share the next steps for joining the closed test and installing LearnOnTheRoad from Google Play.
