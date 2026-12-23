// Problem bank for the Calc I prep page.
// Text is plain; anything between dollar signs is LaTeX, typeset by KaTeX.
// Each problem: q = prompt, h = concept hint (no answer in it), a = answer, w = common mistake (optional).
// Problem ids are built from the item id and position: d01p1, t1p3, and so on.
// Saved progress is keyed by those ids, so do not reorder problems inside an item.
(() => {
  const R = String.raw;

  const weeks = [
    { n: 1, title: 'Functions', blurb: 'Composition, inverses, rational functions, and the difference quotient.' },
    { n: 2, title: 'Exponentials and logarithms', blurb: 'Powers, log laws, and solving for a variable stuck in an exponent.' },
    { n: 3, title: 'Trigonometry', blurb: 'Unit circle, identities, inverse trig, and trig equations.' },
    { n: 4, title: 'Calculus preview', blurb: 'Rates of change, limits, and your first derivatives.' }
  ];

  const items = [
    // ───────────── Week 1 ─────────────
    {
      id: 'd01', kind: 'day', week: 1, n: 1, title: 'Composition',
      why: R`Almost every function you differentiate in Calc I is one function sitting inside another. Composition is how they are built. Tomorrow you take them apart.`,
      problems: [
        { q: R`Let $f(x)=2x-3$ and $g(x)=x^2+1$. Find $(f\circ g)(x)$ and $(g\circ f)(x)$.`,
          h: R`$(f\circ g)(x)$ means $f(g(x))$: the inside function runs first. Replace every $x$ in $f$ with the whole of $g(x)$, in parentheses.`,
          a: R`$(f\circ g)(x)=2x^2-1$ and $(g\circ f)(x)=4x^2-12x+10$. The order matters.` },
        { q: R`Let $f(x)=\dfrac{1}{x}$ and $g(x)=x-4$. Find $(f\circ g)(x)$ and its domain.`,
          h: R`For the domain of a composition, $x$ must be allowed into $g$, and then $g(x)$ must be allowed into $f$.`,
          a: R`$(f\circ g)(x)=\dfrac{1}{x-4}$, with domain $(-\infty,4)\cup(4,\infty)$.` },
        { q: R`Let $f(x)=\sqrt{x}$ and $g(x)=x^2-9$. Find the domain of $(f\circ g)(x)$.`,
          h: R`You need $x^2-9\ge 0$. That is a quadratic inequality: factor, find the zeros, test the intervals.`,
          a: R`$(f\circ g)(x)=\sqrt{x^2-9}$, with domain $(-\infty,-3]\cup[3,\infty)$.` },
        { q: R`Let $f(x)=\dfrac{x}{x+2}$ and $g(x)=3x-2$. Find and simplify $(f\circ g)(x)$, and state its domain.`,
          h: R`Substitute, then simplify the denominator before deciding what $x$ cannot be.`,
          a: R`$(f\circ g)(x)=\dfrac{3x-2}{3x}$, with domain $x\ne 0$.` },
        { q: R`Let $f(x)=x^2-4x$. Expand $f(x+h)$.`,
          h: R`$f(x+h)$ is a composition with $x+h$ inside. Every $x$ becomes $(x+h)$, parentheses included, and $(x+h)^2$ has three terms.`,
          a: R`$x^2+2xh+h^2-4x-4h$` }
      ]
    },
    {
      id: 'd02', kind: 'day', week: 1, n: 2, title: 'Taking functions apart',
      why: R`The chain rule works from the outside in. Before you can use it you have to see which function is the wrapper and which is the filling.`,
      problems: [
        { q: R`Write $H(x)=(3x-5)^4$ as $f(g(x))$.`,
          h: R`If you computed this for a number, what is the last operation you would do? That last step is the outside function.`,
          a: R`Inside: $g(x)=3x-5$. Outside: $f(x)=x^4$.` },
        { q: R`Write $H(x)=\sqrt{x^2+1}$ as $f(g(x))$.`,
          h: R`The inside is whatever sits under the root.`,
          a: R`Inside: $g(x)=x^2+1$. Outside: $f(x)=\sqrt{x}$.` },
        { q: R`Write $H(x)=\dfrac{1}{(2x+7)^3}$ as $f(g(x))$.`,
          h: R`Rewrite it with a negative exponent first. Then the outside is a single power function.`,
          a: R`Inside: $g(x)=2x+7$. Outside: $f(x)=x^{-3}$, the same as $\dfrac{1}{x^3}$.` },
        { q: R`Name the inside and outside functions for $\sin(x^2)$, and then for $\sin^2 x$.`,
          h: R`$\sin^2 x$ is shorthand for $(\sin x)^2$. Which operation happens last in each?`,
          a: R`$\sin(x^2)$: inside $x^2$, outside sine. $\sin^2 x$: inside $\sin x$, outside squaring.` },
        { q: R`$H(x)=\cos^3(2x)$ has three layers. Name them from the inside out.`,
          h: R`Rewrite it as $(\cos(2x))^3$ and compute it for a number in your head, one step at a time.`,
          a: R`First $2x$, then cosine, then cubing.` }
      ]
    },
    {
      id: 'd03', kind: 'day', week: 1, n: 3, title: 'Inverse functions',
      why: R`Logarithms undo exponentials and inverse trig undoes trig. Calc I leans on both, and they all follow the same swap-and-solve idea.`,
      problems: [
        { q: R`Find the inverse of $f(x)=3x-12$.`,
          h: R`Write $y=f(x)$, swap $x$ and $y$, and solve for $y$. The inverse undoes each step in reverse order.`,
          a: R`$f^{-1}(x)=\dfrac{x+12}{3}$` },
        { q: R`Find the inverse of $f(x)=\dfrac{2x+1}{x-3}$.`,
          h: R`After swapping, clear the fraction. Then collect every term containing $y$ on one side and factor $y$ out.`,
          a: R`$f^{-1}(x)=\dfrac{3x+1}{x-2}$` },
        { q: R`Find the inverse of $f(x)=x^3+5$.`,
          h: R`Undo the last operation first.`,
          a: R`$f^{-1}(x)=\sqrt[3]{x-5}$` },
        { q: R`Find the inverse of $f(x)=\sqrt{x-2}$, and state the inverse's domain.`,
          h: R`The inverse's domain is the original's range. What outputs can a square root give?`,
          a: R`$f^{-1}(x)=x^2+2$, for $x\ge 0$ only.` },
        { q: R`Is $f(x)=x^2-4x$ one-to-one? If not, restrict its domain so that it is.`,
          h: R`One-to-one means no output is hit twice. Look for two inputs with the same output. The vertex tells you where to cut.`,
          a: R`No: $f(0)=f(4)=0$. Restricting to $x\ge 2$, the right side of the vertex, makes it one-to-one.` }
      ]
    },
    {
      id: 'd04', kind: 'day', week: 1, n: 4, title: 'Rational functions and asymptotes',
      why: R`Limits are a precise way of asking what a function does near a hole or an asymptote, and far out to the left and right. You already know how to find those. Calculus gives them new notation.`,
      problems: [
        { q: R`For $f(x)=\dfrac{3x+6}{x-2}$, find the intercepts and the vertical and horizontal asymptotes.`,
          h: R`Vertical asymptote: where the denominator is zero after canceling. Horizontal: compare degrees. Equal degrees give the ratio of leading coefficients.`,
          a: R`$x$-intercept $-2$, $y$-intercept $-3$, vertical asymptote $x=2$, horizontal asymptote $y=3$.` },
        { q: R`For $f(x)=\dfrac{x^2-9}{x^2-x-6}$, find any holes and all asymptotes.`,
          h: R`Factor the top and bottom first. A factor that cancels gives a hole, not an asymptote.`,
          a: R`$f(x)=\dfrac{(x-3)(x+3)}{(x-3)(x+2)}$. Hole at $x=3$ (height $\tfrac{6}{5}$), vertical asymptote $x=-2$, horizontal asymptote $y=1$.` },
        { q: R`For $f(x)=\dfrac{2x}{x^2+1}$, find all asymptotes.`,
          h: R`Can the denominator ever be zero? Then compare degrees: what happens when the bottom has the higher degree?`,
          a: R`No vertical asymptote, since $x^2+1$ is never zero. Horizontal asymptote $y=0$.` },
        { q: R`For $f(x)=\dfrac{x^2+1}{x-1}$, find the vertical asymptote and the slant asymptote.`,
          h: R`A top degree exactly one more than the bottom means a slant asymptote. Divide. The quotient, ignoring the remainder, is the line.`,
          a: R`Vertical asymptote $x=1$. Slant asymptote $y=x+1$.` },
        { q: R`For $f(x)=\dfrac{5x^2-3}{2x^2+x-1}$, find the vertical and horizontal asymptotes.`,
          h: R`Factor the denominator to find its zeros, and check that none cancels with the top.`,
          a: R`$2x^2+x-1=(2x-1)(x+1)$, so the vertical asymptotes are $x=\tfrac12$ and $x=-1$. Horizontal asymptote $y=\tfrac52$.` }
      ]
    },
    {
      id: 'd05', kind: 'day', week: 1, n: 5, title: 'Rates of change',
      why: R`The difference quotient is the derivative with one step left to go. If the algebra here is automatic, the first month of Calc I is mostly new vocabulary.`,
      problems: [
        { q: R`Describe the end behavior of $P(x)=-2x^5+4x^3-x$.`,
          h: R`Only the leading term matters far from zero. Odd degree: the ends go opposite ways. The sign of the leading coefficient decides which.`,
          a: R`$y\to-\infty$ as $x\to\infty$, and $y\to\infty$ as $x\to-\infty$.` },
        { q: R`Simplify the difference quotient $\dfrac{f(x+h)-f(x)}{h}$ for $f(x)=x^2-3x+1$.`,
          h: R`Expand $f(x+h)$ fully and subtract $f(x)$. Every term without an $h$ must cancel. If one survives, recheck your signs.`,
          a: R`$2x+h-3$` },
        { q: R`Simplify the difference quotient for $f(x)=\dfrac{2}{x}$.`,
          h: R`Combine the two fractions in the numerator over a common denominator before dividing by $h$.`,
          a: R`$-\dfrac{2}{x(x+h)}$` },
        { q: R`Simplify the difference quotient for $f(x)=\sqrt{x}$ so that $h$ no longer sits alone in the denominator.`,
          h: R`Multiply the top and bottom by the conjugate $\sqrt{x+h}+\sqrt{x}$. The numerator collapses to $h$.`,
          a: R`$\dfrac{1}{\sqrt{x+h}+\sqrt{x}}$` },
        { q: R`Find the maximum value of $f(x)=-2x^2+12x-5$ and where it occurs.`,
          h: R`The vertex sits at $x=-\dfrac{b}{2a}$. In Calc I you will find this same point by setting a derivative equal to zero.`,
          a: R`Maximum value $13$, at $x=3$.` }
      ]
    },
    {
      id: 't1', kind: 'test', week: 1, n: 1, title: 'Week 1 timed test', minutes: 30,
      problems: [
        { q: R`Let $f(x)=x^2+2$ and $g(x)=\sqrt{x-1}$. Find $(f\circ g)(x)$ and its domain.`,
          a: R`$(f\circ g)(x)=x+1$, with domain $[1,\infty)$. The domain comes from $g$, even though the simplified form hides it.` },
        { q: R`Write $H(x)=\dfrac{1}{\sqrt{5-x}}$ as $f(g(x))$.`,
          a: R`Inside: $g(x)=5-x$. Outside: $f(x)=\dfrac{1}{\sqrt{x}}$.` },
        { q: R`Find the inverse of $f(x)=\dfrac{x-4}{2x+3}$.`,
          a: R`$f^{-1}(x)=\dfrac{3x+4}{1-2x}$` },
        { q: R`For $f(x)=\dfrac{x^2-4}{x^2-5x+6}$, find any holes and all asymptotes.`,
          a: R`Hole at $x=2$ (height $-4$), vertical asymptote $x=3$, horizontal asymptote $y=1$.` },
        { q: R`Simplify the difference quotient for $f(x)=3x^2-x$.`,
          a: R`$6x+3h-1$` },
        { q: R`Find the slant asymptote of $f(x)=\dfrac{2x^2-3x+1}{x+2}$.`,
          a: R`$y=2x-7$` }
      ]
    },

    // ───────────── Week 2 ─────────────
    {
      id: 'd06', kind: 'day', week: 2, n: 6, title: 'Exponents as powers',
      why: R`The power rule only works on expressions written as $x^n$. Half the skill in early derivatives is rewriting roots and fractions as powers first.`,
      problems: [
        { q: R`Simplify $\dfrac{(2x^3y^{-2})^3}{4x^{-1}y}$, using positive exponents only.`,
          h: R`Apply the outer power to every factor, including the 2. Then subtract exponents when dividing.`,
          a: R`$\dfrac{2x^{10}}{y^{7}}$` },
        { q: R`Rewrite each as a single power of $x$: $\ \dfrac{1}{x^4}$, $\ \sqrt{x}$, $\ \dfrac{1}{\sqrt[3]{x^2}}$, $\ x^2\sqrt{x}$.`,
          h: R`Roots are fractional exponents: $\sqrt[n]{x^m}=x^{m/n}$. Moving a factor across the fraction bar flips the sign of its exponent.`,
          a: R`$x^{-4}$, $\ x^{1/2}$, $\ x^{-2/3}$, $\ x^{5/2}$` },
        { q: R`Solve $2^{3x-1}=16$.`,
          h: R`Write both sides with the same base. Equal bases mean equal exponents.`,
          a: R`$x=\tfrac53$` },
        { q: R`Solve $9^{x}=27^{x-1}$.`,
          h: R`Both 9 and 27 are powers of 3.`,
          a: R`$x=3$` },
        { q: R`For $y=e^{x}-2$, find the horizontal asymptote, both intercepts, and the range.`,
          h: R`Start from $y=e^x$, which has asymptote $y=0$ and passes through $(0,1)$. Shift everything down 2.`,
          a: R`Horizontal asymptote $y=-2$. $y$-intercept $-1$. $x$-intercept $x=\ln 2$. Range $(-2,\infty)$.` }
      ]
    },
    {
      id: 'd07', kind: 'day', week: 2, n: 7, title: 'What a logarithm is',
      why: R`A logarithm is an exponent. $\log_b a$ asks: what power of $b$ gives $a$? Hold on to that question and most log problems answer themselves.`,
      problems: [
        { q: R`Evaluate: $\ \log_2 32$, $\ \log_3\tfrac19$, $\ \log_5\sqrt5$, $\ \ln e^4$, $\ \ln 1$, $\ e^{\ln 7}$.`,
          h: R`Ask the question each time: what power of the base gives this number? And $\ln$ is the log with base $e$.`,
          a: R`$5$, $\ -2$, $\ \tfrac12$, $\ 4$, $\ 0$, $\ 7$` },
        { q: R`Rewrite $\log_4 64=3$ in exponential form, and $e^{x}=9$ in logarithmic form.`,
          h: R`$\log_b a=c$ and $b^c=a$ say the same thing. The base stays the base.`,
          a: R`$4^3=64$, and $x=\ln 9$.` },
        { q: R`Find the domain of $\ln(x-5)$ and of $\log(4-x^2)$.`,
          h: R`The inside of a log must be strictly positive. Zero is not allowed.`,
          a: R`$(5,\infty)$ and $(-2,2)$.` },
        { q: R`Solve $\log_3 x=4$ and $\ln x=-1$.`,
          h: R`Convert each to exponential form.`,
          a: R`$x=81$ and $x=\dfrac{1}{e}$.` },
        { q: R`For $y=\ln(x+2)$, find the vertical asymptote, the $x$-intercept, and the domain.`,
          h: R`$\ln x$ has asymptote $x=0$ and crosses the axis at $(1,0)$. Shift left 2.`,
          a: R`Vertical asymptote $x=-2$. $x$-intercept $x=-1$. Domain $(-2,\infty)$.` }
      ]
    },
    {
      id: 'd08', kind: 'day', week: 2, n: 8, title: 'Laws of logarithms',
      why: R`Later in Calc I, logarithmic differentiation turns ugly products and quotients into sums before you differentiate. It only works if expanding is automatic.`,
      problems: [
        { q: R`Expand $\ln\!\left(\dfrac{x^3\sqrt{y}}{z^2}\right)$.`,
          h: R`Products become sums, quotients become differences, powers come out front. Write the root as a power first.`,
          a: R`$3\ln x+\tfrac12\ln y-2\ln z$` },
        { q: R`Expand $\log_2(8x^5)$.`,
          h: R`$\log_2 8$ is just a number.`,
          a: R`$3+5\log_2 x$` },
        { q: R`Combine into a single logarithm: $2\ln x-\ln(x+1)+\tfrac12\ln y$.`,
          h: R`Work in reverse order. Coefficients go back up as exponents first. Then sums become products and differences become quotients.`,
          a: R`$\ln\!\left(\dfrac{x^2\sqrt{y}}{x+1}\right)$` },
        { q: R`True or false? (a) $\ln(a+b)=\ln a+\ln b$ (b) $\ln(ab)=\ln a+\ln b$ (c) $(\ln a)^2=2\ln a$ (d) $\ln\dfrac{a}{b}=\ln a-\ln b$`,
          h: R`The laws act on products, quotients and powers of the input. There is no law for the log of a sum.`,
          a: R`(a) False. (b) True. (c) False: the power has to be on the input, as in $\ln(a^2)=2\ln a$. (d) True.` },
        { q: R`Expand $\ln\!\left(\dfrac{(x^2+1)^4}{\sqrt{x-3}}\right)$ as far as possible.`,
          h: R`Go as far as the laws allow, then stop. $x^2+1$ is a sum, so it stays inside its log.`,
          a: R`$4\ln(x^2+1)-\tfrac12\ln(x-3)$` }
      ]
    },
    {
      id: 'd09', kind: 'day', week: 2, n: 9, title: 'Exponential equations',
      why: R`Setting a derivative equal to zero often leaves an exponential equation. Taking a log of both sides is the move that frees the variable from the exponent.`,
      problems: [
        { q: R`Solve $e^{2x}=7$.`,
          h: R`Isolate the exponential, then take $\ln$ of both sides. $\ln$ and $e$ undo each other.`,
          a: R`$x=\dfrac{\ln 7}{2}$` },
        { q: R`Solve $5\cdot 3^{x}=40$.`,
          h: R`Divide first. You cannot take a log through the 5.`,
          a: R`$x=\dfrac{\ln 8}{\ln 3}$` },
        { q: R`Solve $4e^{3-x}=20$.`,
          h: R`Isolate $e^{3-x}$, take $\ln$, then solve the linear equation that is left.`,
          a: R`$x=3-\ln 5$` },
        { q: R`Solve $2^{x+1}=5^{x}$.`,
          h: R`Take $\ln$ of both sides and bring both exponents down. Now it is linear in $x$: collect the $x$ terms and factor.`,
          a: R`$x=\dfrac{\ln 2}{\ln 5-\ln 2}$` },
        { q: R`Solve $e^{2x}-5e^{x}+6=0$.`,
          h: R`$e^{2x}=(e^x)^2$. Let $u=e^x$ and it becomes a quadratic.`,
          a: R`$x=\ln 2$ or $x=\ln 3$` }
      ]
    },
    {
      id: 'd10', kind: 'day', week: 2, n: 10, title: 'Logarithmic equations',
      why: R`Log equations hide a trap you already know from domains: an answer can solve the algebra and still be illegal. Checking is part of the problem.`,
      problems: [
        { q: R`Solve $\ln x+\ln(x-3)=\ln 10$.`,
          h: R`Combine the left side into one log. If $\ln A=\ln B$ then $A=B$. Then check each answer in the original equation.`,
          a: R`$x=5$. The other root, $x=-2$, is rejected because it puts a negative inside a log.` },
        { q: R`Solve $\log_2 x+\log_2(x-2)=3$.`,
          h: R`Make one log on the left, then convert to exponential form.`,
          a: R`$x=4$. Reject $x=-2$.` },
        { q: R`Solve $\log(x+9)-\log x=1$.`,
          h: R`$\log$ with no base written is base 10. A difference of logs is the log of a quotient.`,
          a: R`$x=1$` },
        { q: R`Solve $\ln(2x-1)=3$.`,
          h: R`Convert to exponential form, then solve for $x$.`,
          a: R`$x=\dfrac{e^3+1}{2}$` },
        { q: R`Solve $2\ln x=\ln(4x+12)$.`,
          h: R`Move the 2 up as an exponent so each side is a single log.`,
          a: R`$x=6$. Reject $x=-2$.` }
      ]
    },
    {
      id: 't2', kind: 'test', week: 2, n: 2, title: 'Week 2 timed test', minutes: 30,
      problems: [
        { q: R`Rewrite each as a single power of $x$: $\ \dfrac{1}{\sqrt{x^3}}$ and $x\sqrt[3]{x}$.`,
          a: R`$x^{-3/2}$ and $x^{4/3}$` },
        { q: R`Evaluate: $\ \log_2\tfrac18$, $\ \ln e^{-2}$, $\ e^{2\ln 3}$.`,
          a: R`$-3$, $\ -2$, $\ 9$` },
        { q: R`Expand $\ln\!\left(\dfrac{\sqrt{x}\,(x+1)^3}{x-2}\right)$.`,
          a: R`$\tfrac12\ln x+3\ln(x+1)-\ln(x-2)$` },
        { q: R`Solve $3e^{2x-1}=12$.`,
          a: R`$x=\dfrac{1+\ln 4}{2}$` },
        { q: R`Solve $\log_3(x+6)-\log_3(x-2)=2$.`,
          a: R`$x=3$` },
        { q: R`Solve $\log_2 x+\log_2(x-6)=4$.`,
          a: R`$x=8$. Reject $x=-2$.` }
      ]
    },

    // ───────────── Week 3 ─────────────
    {
      id: 'd11', kind: 'day', week: 3, n: 11, title: 'The unit circle',
      why: R`Calc I assumes you can produce these values instantly, in radians. Draw the circle from a blank page before you start each day this week.`,
      problems: [
        { q: R`Give exact values: $\ \sin\tfrac{\pi}{6}$, $\ \cos\tfrac{\pi}{4}$, $\ \tan\tfrac{\pi}{3}$, $\ \sin\tfrac{\pi}{2}$, $\ \cos\pi$, $\ \tan\tfrac{\pi}{2}$.`,
          h: R`On the unit circle the point is $(\cos t,\sin t)$, and $\tan t=\dfrac{\sin t}{\cos t}$. What happens to tangent when cosine is 0?`,
          a: R`$\tfrac12$, $\ \tfrac{\sqrt2}{2}$, $\ \sqrt3$, $\ 1$, $\ -1$, $\ $undefined` },
        { q: R`Give exact values: $\ \sin\tfrac{5\pi}{6}$, $\ \cos\tfrac{2\pi}{3}$, $\ \tan\tfrac{3\pi}{4}$.`,
          h: R`Find the reference angle, take its value, then fix the sign by quadrant. In Quadrant II only sine is positive.`,
          a: R`$\tfrac12$, $\ -\tfrac12$, $\ -1$` },
        { q: R`Give exact values: $\ \sin\tfrac{7\pi}{6}$, $\ \cos\tfrac{5\pi}{4}$, $\ \sin\tfrac{5\pi}{3}$, $\ \cos\tfrac{11\pi}{6}$.`,
          h: R`Quadrant III: only tangent is positive. Quadrant IV: only cosine is positive.`,
          a: R`$-\tfrac12$, $\ -\tfrac{\sqrt2}{2}$, $\ -\tfrac{\sqrt3}{2}$, $\ \tfrac{\sqrt3}{2}$` },
        { q: R`Give exact values: $\ \sin\!\left(-\tfrac{\pi}{3}\right)$, $\ \cos\tfrac{13\pi}{6}$, $\ \tan\!\left(-\tfrac{5\pi}{4}\right)$.`,
          h: R`Add or subtract $2\pi$ until the angle lands between $0$ and $2\pi$. Or use symmetry: sine and tangent are odd, cosine is even.`,
          a: R`$-\tfrac{\sqrt3}{2}$, $\ \tfrac{\sqrt3}{2}$, $\ -1$` },
        { q: R`Find the reference angle for $\tfrac{7\pi}{4}$, for $\tfrac{4\pi}{3}$, and for $\tfrac{5\pi}{6}$.`,
          h: R`The reference angle is the acute angle to the $x$-axis, never the $y$-axis. Measure to $\pi$ or $2\pi$, whichever is closer.`,
          a: R`$\tfrac{\pi}{4}$, $\ \tfrac{\pi}{3}$, $\ \tfrac{\pi}{6}$` }
      ]
    },
    {
      id: 'd12', kind: 'day', week: 3, n: 12, title: 'Six functions and the core identities',
      why: R`Trig derivatives constantly swap one function for another. $\sin^2x+\cos^2x=1$ and its two cousins do nearly all of that work.`,
      problems: [
        { q: R`Given $\sin\theta=\tfrac35$ with $\theta$ in Quadrant II, find the other five trig functions.`,
          h: R`Use $\sin^2\theta+\cos^2\theta=1$ for the size of cosine, then the quadrant for its sign.`,
          a: R`$\cos\theta=-\tfrac45$, $\ \tan\theta=-\tfrac34$, $\ \csc\theta=\tfrac53$, $\ \sec\theta=-\tfrac54$, $\ \cot\theta=-\tfrac43$` },
        { q: R`Given $\tan\theta=-2$ with $\theta$ in Quadrant IV, find $\sin\theta$ and $\cos\theta$.`,
          h: R`$1+\tan^2\theta=\sec^2\theta$ gives you secant, and cosine is its reciprocal. Cosine is positive in Quadrant IV.`,
          a: R`$\cos\theta=\tfrac{\sqrt5}{5}$ and $\sin\theta=-\tfrac{2\sqrt5}{5}$` },
        { q: R`Simplify $\dfrac{1-\cos^2x}{\sin x}$, and then $\tan x\cos x$.`,
          h: R`Rearrange the Pythagorean identity for the first. Write tangent as sine over cosine for the second.`,
          a: R`Both simplify to $\sin x$.` },
        { q: R`Simplify $\sec^2x-\tan^2x$, and expand $(\sin x+\cos x)^2$.`,
          h: R`The first is a rearranged identity. For the second, multiply it out, then look for $\sin^2x+\cos^2x$.`,
          a: R`$1$, and $1+2\sin x\cos x$, which is the same as $1+\sin 2x$.` },
        { q: R`Verify the identity $\dfrac{\cos x}{1-\sin x}=\dfrac{1+\sin x}{\cos x}$.`,
          h: R`Work on one side only. Multiply the left side's top and bottom by $1+\sin x$. The denominator becomes a difference of squares.`,
          a: R`$\dfrac{\cos x\,(1+\sin x)}{1-\sin^2x}=\dfrac{\cos x\,(1+\sin x)}{\cos^2x}=\dfrac{1+\sin x}{\cos x}$` }
      ]
    },
    {
      id: 'd13', kind: 'day', week: 3, n: 13, title: 'Double-angle and sum formulas',
      why: R`The derivative of sine comes straight out of the sum formula for $\sin(x+h)$. The double-angle formulas keep coming back all through calculus.`,
      problems: [
        { q: R`Given $\sin x=\tfrac35$ with $x$ in Quadrant I, find $\sin 2x$ and $\cos 2x$.`,
          h: R`$\sin 2x=2\sin x\cos x$, so you need $\cos x$ first.`,
          a: R`$\cos x=\tfrac45$, so $\sin 2x=\tfrac{24}{25}$ and $\cos 2x=\tfrac{7}{25}$.` },
        { q: R`Write $\cos 2x$ in its three equivalent forms.`,
          h: R`Start from $\cos^2x-\sin^2x$. Use the Pythagorean identity to remove sine, then again to remove cosine.`,
          a: R`$\cos^2x-\sin^2x\;=\;2\cos^2x-1\;=\;1-2\sin^2x$` },
        { q: R`Solve $\cos 2x=2\cos^2x-1$ for $\cos^2x$, and solve $\cos 2x=1-2\sin^2x$ for $\sin^2x$.`,
          h: R`Plain algebra: treat $\cos^2x$, or $\sin^2x$, as the unknown.`,
          a: R`$\cos^2x=\dfrac{1+\cos 2x}{2}$ and $\sin^2x=\dfrac{1-\cos 2x}{2}$` },
        { q: R`Find the exact value of $\sin\tfrac{\pi}{12}$.`,
          h: R`$\tfrac{\pi}{12}=\tfrac{\pi}{3}-\tfrac{\pi}{4}$, and $\sin(A-B)=\sin A\cos B-\cos A\sin B$. In the sine formulas, each term pairs a sine with a cosine.`,
          a: R`$\dfrac{\sqrt6-\sqrt2}{4}$` },
        { q: R`Expand $\sin(x+h)$.`,
          h: R`Use the sum formula for sine, with $A=x$ and $B=h$.`,
          a: R`$\sin x\cos h+\cos x\sin h$. This expansion is the first line of the proof that the derivative of sine is cosine.` }
      ]
    },
    {
      id: 'd14', kind: 'day', week: 3, n: 14, title: 'Inverse trig',
      why: R`Inverse trig functions answer the question: which angle? Each one only ever returns angles from a fixed range, and Calc I problems depend on knowing that range.`,
      problems: [
        { q: R`Evaluate in radians: $\ \sin^{-1}\tfrac12$, $\ \cos^{-1}\!\left(-\tfrac12\right)$, $\ \tan^{-1}1$, $\ \sin^{-1}\!\left(-\tfrac{\sqrt3}{2}\right)$, $\ \cos^{-1}0$, $\ \tan^{-1}\!\left(-\sqrt3\right)$.`,
          h: R`$\sin^{-1}$ and $\tan^{-1}$ answer between $-\tfrac{\pi}{2}$ and $\tfrac{\pi}{2}$, the right half of the circle. $\cos^{-1}$ answers between $0$ and $\pi$, the top half.`,
          a: R`$\tfrac{\pi}{6}$, $\ \tfrac{2\pi}{3}$, $\ \tfrac{\pi}{4}$, $\ -\tfrac{\pi}{3}$, $\ \tfrac{\pi}{2}$, $\ -\tfrac{\pi}{3}$` },
        { q: R`State the range of $\sin^{-1}x$, of $\cos^{-1}x$, and of $\tan^{-1}x$.`,
          h: R`The range of each inverse is the restricted domain of the original, chosen so the original is one-to-one.`,
          a: R`$\left[-\tfrac{\pi}{2},\tfrac{\pi}{2}\right]$, $\ [0,\pi]$, $\ \left(-\tfrac{\pi}{2},\tfrac{\pi}{2}\right)$` },
        { q: R`Evaluate $\cos\!\left(\sin^{-1}\tfrac{5}{13}\right)$ and $\tan\!\left(\cos^{-1}\tfrac35\right)$.`,
          h: R`Call the inside angle $\theta$ and draw a right triangle for it. Label two sides from the given ratio and get the third from the Pythagorean theorem.`,
          a: R`$\tfrac{12}{13}$ and $\tfrac43$` },
        { q: R`Evaluate $\sin^{-1}\!\left(\sin\tfrac{5\pi}{6}\right)$.`,
          h: R`Evaluate the inside first. The final answer must lie in $\left[-\tfrac{\pi}{2},\tfrac{\pi}{2}\right]$.`,
          a: R`$\tfrac{\pi}{6}$, not $\tfrac{5\pi}{6}$.` },
        { q: R`Rewrite as algebraic expressions in $x$: $\ \cos(\tan^{-1}x)$ and $\sin(\cos^{-1}x)$.`,
          h: R`Same triangle method, with $x$ as a side length. $\tan\theta=\tfrac{x}{1}$ means opposite $x$ and adjacent $1$.`,
          a: R`$\dfrac{1}{\sqrt{1+x^2}}$ and $\sqrt{1-x^2}$` }
      ]
    },
    {
      id: 'd15', kind: 'day', week: 3, n: 15, title: 'Solving trig equations',
      why: R`Finding maxima and minima means solving $f'(x)=0$. When $f$ involves trig, that is a trig equation on an interval, and you need every solution, not just one.`,
      problems: [
        { q: R`Solve on $[0,2\pi)$: $\ 2\sin x-1=0$.`,
          h: R`Isolate the trig function, find the reference angle, then list every quadrant where the sign fits.`,
          a: R`$x=\tfrac{\pi}{6},\ \tfrac{5\pi}{6}$` },
        { q: R`Solve on $[0,2\pi)$: $\ 2\cos x+\sqrt3=0$.`,
          h: R`Cosine is negative in Quadrants II and III.`,
          a: R`$x=\tfrac{5\pi}{6},\ \tfrac{7\pi}{6}$` },
        { q: R`Solve on $[0,2\pi)$: $\ \tan x=1$.`,
          h: R`Tangent repeats every $\pi$, so expect two answers in one trip around the circle.`,
          a: R`$x=\tfrac{\pi}{4},\ \tfrac{5\pi}{4}$` },
        { q: R`Solve on $[0,2\pi)$: $\ 2\cos^2x-\cos x-1=0$.`,
          h: R`This is a quadratic in $\cos x$. Let $u=\cos x$, factor, then solve each piece.`,
          a: R`$(2\cos x+1)(\cos x-1)=0$, so $x=0,\ \tfrac{2\pi}{3},\ \tfrac{4\pi}{3}$.` },
        { q: R`Solve on $[0,2\pi)$: $\ \sin 2x=\cos x$.`,
          h: R`Replace $\sin 2x$ with $2\sin x\cos x$, move everything to one side, and factor. Never divide by $\cos x$: that throws away solutions.`,
          a: R`$\cos x\,(2\sin x-1)=0$, so $x=\tfrac{\pi}{6},\ \tfrac{\pi}{2},\ \tfrac{5\pi}{6},\ \tfrac{3\pi}{2}$.` }
      ]
    },
    {
      id: 't3', kind: 'test', week: 3, n: 3, title: 'Week 3 timed test', minutes: 30,
      problems: [
        { q: R`Give exact values: $\ \cos\tfrac{7\pi}{6}$, $\ \sin\tfrac{3\pi}{2}$, $\ \tan\tfrac{2\pi}{3}$, $\ \sec\tfrac{\pi}{3}$.`,
          a: R`$-\tfrac{\sqrt3}{2}$, $\ -1$, $\ -\sqrt3$, $\ 2$` },
        { q: R`Given $\cos\theta=-\tfrac{5}{13}$ with $\theta$ in Quadrant III, find $\sin\theta$ and $\tan\theta$.`,
          a: R`$\sin\theta=-\tfrac{12}{13}$ and $\tan\theta=\tfrac{12}{5}$` },
        { q: R`Simplify $\dfrac{\sec x-\cos x}{\sin x}$ to a single trig function.`,
          a: R`$\tan x$` },
        { q: R`Evaluate: $\ \sin^{-1}\!\left(-\tfrac12\right)$, $\ \cos^{-1}\!\left(-\tfrac{\sqrt2}{2}\right)$, $\ \sin\!\left(\tan^{-1}\tfrac34\right)$.`,
          a: R`$-\tfrac{\pi}{6}$, $\ \tfrac{3\pi}{4}$, $\ \tfrac35$` },
        { q: R`Solve on $[0,2\pi)$: $\ 2\sin^2x-1=0$.`,
          a: R`$x=\tfrac{\pi}{4},\ \tfrac{3\pi}{4},\ \tfrac{5\pi}{4},\ \tfrac{7\pi}{4}$` },
        { q: R`Solve on $[0,2\pi)$: $\ \cos 2x+\cos x=0$.`,
          a: R`$2\cos^2x+\cos x-1=0$, so $x=\tfrac{\pi}{3},\ \pi,\ \tfrac{5\pi}{3}$.` }
      ]
    },

    // ───────────── Week 4 ─────────────
    {
      id: 'd16', kind: 'day', week: 4, n: 16, title: 'From average rate to slope at a point',
      why: R`The derivative is what an average rate of change turns into as the interval shrinks to nothing. Today you watch that happen with numbers.`,
      problems: [
        { q: R`For $f(x)=x^2$, find the average rate of change on $[1,3]$, $[1,2]$, $[1,1.1]$ and $[1,1.01]$. What number are they approaching?`,
          h: R`Average rate of change is $\dfrac{f(b)-f(a)}{b-a}$, the slope of the secant line through the two points.`,
          a: R`$4$, $\ 3$, $\ 2.1$, $\ 2.01$. They approach $2$, the slope of the curve at $x=1$.` },
        { q: R`A dropped ball falls $s(t)=16t^2$ feet in $t$ seconds. Find its average velocity from $t=1$ to $t=2$, and from $t=1$ to $t=1.5$.`,
          h: R`Average velocity is change in position over change in time. Same formula, new name.`,
          a: R`$48$ ft/s and $40$ ft/s.` },
        { q: R`Find the equation of the secant line to $y=x^2$ through the points where $x=1$ and $x=3$.`,
          h: R`Two points give a slope. Point-slope form gives the line.`,
          a: R`Slope $4$, so $y=4x-3$.` },
        { q: R`The difference quotient for $f(x)=x^2$ simplifies to $2x+h$. What does it become as $h$ shrinks to $0$, and what does that say about the slope at $x=1$?`,
          h: R`Let $h$ get closer and closer to zero in $2x+h$.`,
          a: R`It becomes $2x$. At $x=1$ the slope is $2$, matching problem 1. That limit is the derivative.` },
        { q: R`On Day 5 you found the difference quotient for $f(x)=x^2-3x+1$ is $2x+h-3$. Use it to find the slope of the curve at $x=4$.`,
          h: R`Let $h\to 0$ in the simplified difference quotient, then plug in the $x$-value.`,
          a: R`The slope formula is $2x-3$, so at $x=4$ the slope is $5$.` }
      ]
    },
    {
      id: 'd17', kind: 'day', week: 4, n: 17, title: 'What a limit is',
      why: R`A limit asks what value a function is heading toward, not what it equals at the point. Those two can differ, and that gap is the whole idea.`,
      problems: [
        { q: R`Find $\displaystyle\lim_{x\to2}\,(3x+1)$.`,
          h: R`For a function with no breaks, the value it is heading toward is simply its value there.`,
          a: R`$7$` },
        { q: R`Find $\displaystyle\lim_{x\to3}\dfrac{x^2-9}{x-3}$.`,
          h: R`Plugging in gives $\tfrac00$, which means: simplify first. This is a hole, like Day 4.`,
          a: R`$6$. The function equals $x+3$ everywhere except at $x=3$.` },
        { q: R`Let $f(x)=\begin{cases}x+1, & x<1\\ 4, & x=1\\ 3-x, & x>1\end{cases}$ Find the left-hand limit, the right-hand limit, and the limit as $x\to1$, and then $f(1)$.`,
          h: R`From the left, use the rule for $x<1$. From the right, the rule for $x>1$. The value at the point itself plays no part in the limit.`,
          a: R`Left $2$, right $2$, so the limit is $2$. But $f(1)=4$.` },
        { q: R`Let $f(x)=\begin{cases}x^2, & x<2\\ x+5, & x\ge2\end{cases}$ Does $\displaystyle\lim_{x\to2}f(x)$ exist?`,
          h: R`The two-sided limit exists only if both sides agree.`,
          a: R`No. From the left it approaches $4$, from the right $7$.` },
        { q: R`What happens to $\dfrac{1}{x^2}$ as $x\to0$? Connect your answer to the graph.`,
          h: R`Try $x=0.1$ and $x=0.01$, and then their negatives.`,
          a: R`It grows without bound: $\displaystyle\lim_{x\to0}\dfrac{1}{x^2}=\infty$. On the graph that is the vertical asymptote at $x=0$.` }
      ]
    },
    {
      id: 'd18', kind: 'day', week: 4, n: 18, title: 'Limits by algebra',
      why: R`Most Calc I limit problems are algebra problems in disguise. Factor, rationalize, or combine fractions until the $\tfrac00$ disappears, then plug in.`,
      problems: [
        { q: R`Find $\displaystyle\lim_{x\to4}\dfrac{x^2-16}{x-4}$.`,
          h: R`Factor and cancel, then plug in.`,
          a: R`$8$` },
        { q: R`Find $\displaystyle\lim_{x\to-1}\dfrac{x^2+3x+2}{x+1}$.`,
          h: R`Factor the numerator. One factor will match the denominator.`,
          a: R`$1$` },
        { q: R`Find $\displaystyle\lim_{x\to9}\dfrac{\sqrt{x}-3}{x-9}$.`,
          h: R`Multiply by the conjugate of the numerator. Or notice that $x-9=(\sqrt{x}-3)(\sqrt{x}+3)$.`,
          a: R`$\tfrac16$` },
        { q: R`Find $\displaystyle\lim_{h\to0}\dfrac{(2+h)^2-4}{h}$.`,
          h: R`Expand, cancel the 4s, and factor out $h$.`,
          a: R`$4$. This is the slope of $y=x^2$ at $x=2$.` },
        { q: R`Find $\displaystyle\lim_{x\to1}\dfrac{\frac{1}{x}-1}{x-1}$.`,
          h: R`Combine the numerator into one fraction first. Watch for $1-x=-(x-1)$.`,
          a: R`$-1$` }
      ]
    },
    {
      id: 'd19', kind: 'day', week: 4, n: 19, title: 'Limits at infinity',
      why: R`Horizontal asymptotes and end behavior were limits at infinity all along. Only the notation is new.`,
      problems: [
        { q: R`Find $\displaystyle\lim_{x\to\infty}\dfrac{3x^2+1}{5x^2-2x}$.`,
          h: R`Same rule as horizontal asymptotes: equal degrees give the ratio of leading coefficients.`,
          a: R`$\tfrac35$` },
        { q: R`Find $\displaystyle\lim_{x\to\infty}\dfrac{4x+7}{x^2+1}$.`,
          h: R`The bottom has the higher degree, so it wins.`,
          a: R`$0$` },
        { q: R`Find $\displaystyle\lim_{x\to\infty}\dfrac{x^3-1}{2x^2+5}$.`,
          h: R`The top has the higher degree. Does the fraction settle down?`,
          a: R`$\infty$. It grows without bound.` },
        { q: R`Find $\displaystyle\lim_{x\to-\infty}e^{x}$, $\ \displaystyle\lim_{x\to\infty}e^{-x}$, and $\displaystyle\lim_{x\to0^+}\ln x$.`,
          h: R`Picture the graphs of $e^x$ and $\ln x$ and where their asymptotes are.`,
          a: R`$0$, $\ 0$, $\ -\infty$` },
        { q: R`Find $\displaystyle\lim_{x\to\infty}\tan^{-1}x$.`,
          h: R`Which angle has a tangent that grows without bound? Remember the range of $\tan^{-1}$.`,
          a: R`$\tfrac{\pi}{2}$` }
      ]
    },
    {
      id: 'd20', kind: 'day', week: 4, n: 20, title: 'Your first derivatives',
      why: R`This is the first real topic of Calc I: $f'(x)=\displaystyle\lim_{h\to0}\dfrac{f(x+h)-f(x)}{h}$. You have already done every step of it this month.`,
      problems: [
        { q: R`Use the limit definition to find $f'(x)$ for $f(x)=x^2$.`,
          h: R`Simplify the difference quotient completely, then let $h\to0$.`,
          a: R`$f'(x)=2x$` },
        { q: R`Use the limit definition to find $f'(x)$ for $f(x)=3x^2-5x$.`,
          h: R`Expand $3(x+h)^2$ carefully. After subtracting, every surviving term has an $h$.`,
          a: R`$f'(x)=6x-5$` },
        { q: R`Use the limit definition to find $f'(x)$ for $f(x)=\dfrac{1}{x}$.`,
          h: R`Common denominator in the numerator, then cancel the $h$.`,
          a: R`$f'(x)=-\dfrac{1}{x^2}$` },
        { q: R`Use the limit definition to find $f'(x)$ for $f(x)=\sqrt{x}$.`,
          h: R`Multiply by the conjugate, cancel the $h$, then let $h\to0$.`,
          a: R`$f'(x)=\dfrac{1}{2\sqrt{x}}$` },
        { q: R`Find the equation of the tangent line to $y=x^2$ at $x=3$.`,
          h: R`The derivative gives the slope at that $x$. The point is $(3,f(3))$.`,
          a: R`Slope $6$ through $(3,9)$, so $y=6x-9$.` }
      ]
    },
    {
      id: 't4', kind: 'test', week: 4, n: 4, title: 'Cumulative timed test', minutes: 40,
      problems: [
        { q: R`Name the inside and outside functions of $H(x)=e^{x^2-1}$.`,
          a: R`Inside: $x^2-1$. Outside: $e^x$.` },
        { q: R`For $f(x)=\dfrac{x^2-1}{x^2-4x+3}$, find any holes and all asymptotes.`,
          a: R`Hole at $x=1$ (height $-1$), vertical asymptote $x=3$, horizontal asymptote $y=1$.` },
        { q: R`Expand $\ln\!\left(\dfrac{x^2}{\sqrt{x+1}}\right)$.`,
          a: R`$2\ln x-\tfrac12\ln(x+1)$` },
        { q: R`Solve $e^{2x}-e^{x}-6=0$.`,
          a: R`$x=\ln 3$. The other factor gives $e^x=-2$, which is impossible.` },
        { q: R`Solve on $[0,2\pi)$: $\ 2\sin^2x+\sin x-1=0$.`,
          a: R`$x=\tfrac{\pi}{6},\ \tfrac{5\pi}{6},\ \tfrac{3\pi}{2}$` },
        { q: R`Find $\displaystyle\lim_{x\to2}\dfrac{x^2+x-6}{x-2}$.`,
          a: R`$5$` },
        { q: R`Use the limit definition to find $f'(x)$ for $f(x)=x^2+4x$.`,
          a: R`$f'(x)=2x+4$` }
      ]
    }
  ];

  // Common-mistake notes, shown with the answer. Keyed by problem id.
  const watch = {
    d01p2: R`Writing the domain in words. Calc exams expect interval notation: two intervals joined by $\cup$.`,
    d01p3: R`Flipping the interval. $x\le -3$ runs left from $-3$, so it is $(-\infty,-3]$. Read your interval back as an inequality before moving on.`,
    d01p5: R`Writing $(x+h)^2$ as $x^2+h^2$. The middle term $2xh$ is the one that survives to become the derivative.`,
    d02p4: R`Treating $\sin^2 x$ and $\sin(x^2)$ as the same thing. They differentiate completely differently, so say the order of operations out loud.`,
    d03p2: R`Dropping a term when distributing $x$ across $(y-3)$. Both $xy$ and $-3x$ have to appear.`,
    d03p4: R`Leaving off the restriction. Without $x\ge 0$, $x^2+2$ is a full parabola and is not the inverse.`,
    d04p2: R`Canceling $(x-3)$ and still calling $x=3$ an asymptote. A canceled factor gives a hole. Only a factor that stays in the denominator gives an asymptote.`,
    d05p2: R`A sign slip when subtracting $f(x)$. Every term changes sign: $-(x^2-3x+1)=-x^2+3x-1$.`,
    d05p3: R`Dropping the numerators when you clear the small fractions. $\dfrac{2}{x+h}-\dfrac{2}{x}$ becomes $\dfrac{2x-2(x+h)}{x(x+h)}$, and both 2s stay.`,
    d05p5: R`Reporting the $x$-value or the $y$-intercept as the maximum. The maximum value is the vertex's $y$-value, $f(3)$.`,
    d06p1: R`Cubing the variables but not the 2. The outer power applies to every factor, so $2^3=8$.`,
    d06p5: R`Taking the range's endpoint from the $y$-intercept. It comes from the asymptote $y=-2$, with a parenthesis because the graph never reaches it.`,
    d07p3: R`Using a bracket. A log's input cannot equal zero, so both ends are parentheses.`,
    d08p1: R`Putting the coefficient inside the log. A square root comes out as $\tfrac12\ln y$, not $\ln\tfrac{y}{2}$.`,
    d09p2: R`Bringing the exponent down while the 5 is still attached. The exponent belongs only to the 3, so divide by 5 first.`,
    d10p1: R`Keeping $x=-2$. Substitute every root back into the original logs before you box an answer.`,
    d11p2: R`Getting the size right and the sign wrong. Decide the quadrant first, then attach the sign.`,
    d11p5: R`Measuring to the $y$-axis. For $\tfrac{4\pi}{3}$ the reference angle is $\tfrac{4\pi}{3}-\pi$, not the distance to $\tfrac{3\pi}{2}$.`,
    d12p1: R`Stopping at $\cos^2\theta=\tfrac{16}{25}$ and taking the positive root. Quadrant II makes cosine negative.`,
    d12p2: R`Pulling the coefficient under the radical. $\dfrac{2}{\sqrt5}=\dfrac{2\sqrt5}{5}$: the 2 stays outside.`,
    d12p3: R`Forgetting the squares. The identity is $\sin^2x+\cos^2x=1$, so $1-\cos^2x$ is $\sin^2x$, not $\sin x$.`,
    d13p4: R`Swapping the pairs. Sine formulas mix (sin·cos, cos·sin) and cosine formulas match (cos·cos, sin·sin). Also, $\sqrt6-\sqrt2$ cannot be combined.`,
    d14p1: R`Answering $\tfrac{5\pi}{3}$ for $\sin^{-1}\!\left(-\tfrac{\sqrt3}{2}\right)$. That angle has the right sine but lies outside the allowed range, so the answer is $-\tfrac{\pi}{3}$.`,
    d14p4: R`Canceling $\sin^{-1}$ against $\sin$. They cancel only when the angle is already between $-\tfrac{\pi}{2}$ and $\tfrac{\pi}{2}$.`,
    d15p1: R`Stopping at one solution. Sine is positive in two quadrants, so there are two answers.`,
    d15p5: R`Dividing both sides by $\cos x$. That deletes the solutions where $\cos x=0$.`,
    d17p3: R`Reporting $f(1)=4$ as the limit. The limit only cares where the function is heading.`,
    d18p5: R`Losing the negative. $\dfrac{1-x}{x}$ divided by $(x-1)$ leaves $-\dfrac{1}{x}$.`,
    d20p2: R`Expanding $3(x+h)^2$ as $3x^2+3h^2$. It is $3x^2+6xh+3h^2$.`
  };
  for (const it of items) it.problems.forEach((p, i) => { const w = watch[it.id + 'p' + (i + 1)]; if (w) p.w = w; });

  window.PREP = { weeks, items };
})();
