# Nightfix

When production breaks at night, Nightfix finds the change that did it, writes the fix, and asks you to approve it in your team chat.

- Reads your errors, your deploys and your code. Works with GitHub and Slack.
- It posts one message: what broke, the line that did it, and the fix.
- You press Approve. It opens the pull request, waits for the tests and deploys.
- It never deploys without a person.

Last month we ran it on our own product. 9 incidents. It found the right change in 8. The middle time from alert to message was 3 min 40 s (`docs/november-log.md`).

It costs 40 dollars a month for one repository. There is a free trial of 14 days.

Start: nightfix.example
