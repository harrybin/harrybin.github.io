---
name: linkedin-post-from-blog
description: Create a brief and engaging LinkedIn post that promotes the blog post currently in context.
---

# LinkedIn Post From Blog

Create a LinkedIn post promoting the blog post in context.

## Instructions

1. Build the blog post URL from the published `https://harrybin.de` site and the post slug.
2. Store the final draft as `.github/social/<slug>.linkedin.md`. LinkedIn promotion content belongs in the repository instead of existing only in chat output.
3. Write a brief, engaging post.
4. Highlight the key points of the blog post.
5. Encourage readers to check it out.
6. Use emojis.
7. Do not use dashes for sentence asides.
8. Do not put colons before an "and".
9. Do not invent or reuse a generated illustration as the LinkedIn attachment. The user must explicitly approve the image selection. By default, let LinkedIn generate the link preview from the published blog URL.
10. Do not publish through a third-party social service without explicit approval. If publication is requested, prefer a Hermes-native LinkedIn connector that uses direct LinkedIn OAuth and does not require a separate paid account.

## Output

Write the final text to `.github/social/<slug>.linkedin.md`, then return the post text. Do not publish it unless the user separately asks for publication.
