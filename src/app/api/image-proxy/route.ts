import { NextRequest, NextResponse } from "next/server";

/**
 * Image Proxy API
 * 
 * Fetches images from Notion's expiring S3 URLs and serves them with long-term caching.
 * This prevents broken images when Notion's signed URLs expire.
 * 
 * Usage: /api/image-proxy?url=<encoded_notion_image_url>
 */

export const runtime = "edge";

const ALLOWED_HOSTS = [
  "prod-files-secure.s3",
  "prod-files.secure.notion.static.com",
  "notion-static.com",
  "images.unsplash.com",
  "cdn.notion.so",
  "s3.us-west-2.amazonaws.com",
  "amazonaws.com",
];

function isAllowedHost(url: string): boolean {
  try {
    const hostname = new URL(url).hostname;
    return ALLOWED_HOSTS.some((allowed) => hostname.includes(allowed));
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url: string, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      headers: {
        "User-Agent": "BlockFrameLabsSiteBot/1.0 (contact@blockframe.cloud)",
        Accept: "image/*,*/*;q=0.8",
      },
      redirect: "follow",
      signal: controller.signal,
    });
    return resp;
  } finally {
    clearTimeout(timeout);
  }
}


// Branded placeholder served when the upstream Notion URL has expired.
// Notion signed URLs die after a while, and old page HTML, cached previews
// and search engines keep hitting the proxy with dead URLs. Returning a
// real image keeps readers and link previews from seeing a broken image.
const PLACEHOLDER_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAABLAAAAJ2CAIAAADAIuwLAAAz20lEQVR42u3dZ3xUZQLo4UlCGgk9dKQj0juCYAPBsqLYUUE6KGKX" +
  "1bWtvSy6imsXCyiKC/aCsGIDRQXpHaSDAgFCIAkhJNwP3uvPi5CcFBICz/ON8M7MyZk3k/lnznlP2LI3Tw8BAABw7Am3CwAAAAQh" +
  "AAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAR6CwhPJl7QUAAIBjkE8IAQAABCEAAACCEAAAAEEIAACA" +
  "IAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEI" +
  "AACAIAQAAEAQAgAAIAgBAAAQhAAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAA" +
  "QBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAABBaBcAAAAIQgAAAAQhAAAA" +
  "ghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQh" +
  "AAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAA" +
  "AEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAIIQAAAAQQgAAIAg" +
  "BAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgA" +
  "AIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABA" +
  "EAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAEAQAgAAIAgB" +
  "AAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAA" +
  "IAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCE" +
  "AAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAIQgAA" +
  "AAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAI" +
  "QgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEA" +
  "AACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAA" +
  "QQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQ" +
  "AAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAA" +
  "gCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAACggJSwC6A4WjD3h9jY2OzHfPjxp7fceod9ZfcCeK0D" +
  "DsUnhAAAAIIQAACAY4lDRuFAl15y4cMP/jPPN8/MzNq3LyMjY9+uXbt2JicnJm779dff1q3fsGz5isWLl/7222Z7mEKek7nVtXuP" +
  "tWvX2e0caz8+Zj4gCIECEBERHhERHR0dHR8fV7VqlVDD/+9/165dN236959+NnnmrNn2FQAAghCOIbVq1axVq2bvK3stX7HyhRdf" +
  "+ejjz+wTAACKinMIoWgc36D+vx9/5O1xr1WpUtneAABAEMIxp13b1h++N77h8Q3sCgAABCEccypUKD/mtRcrVapoVwAAIAjhmJOQ" +
  "UGHkYw/aDwAACEI4FnU6qcOpp3S2HwAAEIRwLLqqz+V2AgAAhcllJyDvDnoV47CwsLi4ktWrVevQod2VV1xWt07tgPfWudNJpUuX" +
  "Sk7eZccCACAIoVjav3//7t0py5avWLZ8xVtvT7jvn3dcesmFQW4YERHetk2rL7/61j4kzw76RwoAgENxyCgcRhkZGXfd88DMWbMD" +
  "jm9Qv76dBgBAofEJIRxeWVlZzz3/8muvPB9kcLXqVY/Ab6FundqtWrVo3OiEOnVqValSOaFChdjYmOjo6MzMzD170nfv3r1585ZN" +
  "v/62dNnyhQsXz/p5Tmpq6uHepMjIyJYtmjVufMIJJzSsUb1apUoVK5QvFx0dExUVlZm5LzUtLS01bWvitk2bNm3YsGnpsuULFixa" +
  "tXrN/v37TcjCFxER3rp1q1NP7tSoUcO6dWqXKVMmLq7kvn37dibv2rx58x133bdkybIDbhIeHl62bJmEChUqVkxIqFChQkL5hIQK" +
  "CRUqJCRUKBUfXzKuZFxcXFzJklFRkRERJUqUiIiIiMjKytq7d++ePenbd+zYvn3Hhg0bV69Zu2TJ0jlzFyQlJRXV9x4bG9u1y6mn" +
  "ntK5ceMTKleuVCo+PjU1bceOHUuWLp/185xPP520ZWtiwLuqmJBw9tnd2rVt3ajRCeXLlYuLi9u7N337jqR169bPm79w2rTvZs6a" +
  "nZWVdZi+kSpVKrdp3bJJk0b169atWrVKxYoJsbExMTEx+/fvT0vbszM5edPGTWvXrZ+/YOGsn+esWPGLaX9QR83E/t3xDep36XJq" +
  "yxbN6tevV75cubi4knv3ZiQnJ69es3bhwsXfTvvux59mZmYW2JyMiYlu1bJFkyaNGtSvV6NG9YoVE8qWKVOyZMnIyMjw8LB9+/bt" +
  "25e5b9++tLS0lNTUlJSU3btTkpKSduzYuWPHjh07krZs3bp585bNW7Zu2bI1PT3dbARBCIXqp5k/79u3r0SJnH/c4uPijpzNrlev" +
  "7mWXXNi9W5caNaof6s1NZGRkqVLxVatWadmy+Tlndw+FQhkZGTNnzf7gw08+mzR5z54C/qUbHR3dvVuXHuee07FDu9jY2EPkR1RU" +
  "VFTZMmWqVq3SvFmTP76+e3fKDz/+9NXX077+ZtrmzVsKc09ecvEFDz/4z7CwsBxHpqamDr3mhhk//HQETuMFc3841D7/w4cff3rL" +
  "rXf8+fnq07tX3z5XVK1a5S9PU0SlitGVKiaUL1fur/czoH+f2/9+cy6zMyI2NjY2NrZcubL16tZp17b1H/+1cNHizyd/8d77H23Z" +
  "sjVPQRuxbHHOH/If8L2XLFly0ICr+vXtXbp0qT8PK1UqvlSp+Jo1jzuze9fb/37zpM+nPP7vpzds2JjdT2LdOjdcP+zM7mdERIQf" +
  "UJvVY2OrV6vasUP7q4cM2LBx0wsvvvLfCe8VYBZWqVL5kot6nnVWt4bHNzjUmN+/oxrVq7Vv3/aSiy8IhULr12/4+JNJ497+byH/" +
  "oB35jqiJnR9ndu86dMjAP7/A/r85GREbG1O5cqUOJ7YbNLDvr7/+NuaNt8a+8fbevXvz8xel7t3OuKBnj86dOkRFRR1qWGRkZGRk" +
  "5O8TMvs7XLJ0WY/zLzUbQRBCoUpPT9++I6lSxYQcR4aHHxFHcTdv1uTmG6/r3LljHm4bGRl5UscTT+p44p13jBj9ypjXx4xLS0vL" +
  "/yaVLl2qX9/efa+6okzp0nm7h/j4uDO6nn5G19PXrVvfpdu5hbYze1128QP33RWkBpOSkgYOvnbe/IVHx7Rv07rlY48+ULtWzeyH" +
  "Bdkz+dS0SeOmTRrfeP2wjz7+7Ikn/1MIldKubeuRjz14qL+k/Pmd7rl/O6vbGaff/+Bj7/z33YMOGHb14OHXDo2IiMjxQWtUr/bg" +
  "/XdffOH5w2+49bffNufzW6hVq+aN1w875+wzD6jQII47rsawawYPHTJgwsT3nxz17LZt2/0WODomdigUqlq1yiMP3hvwt0PVqlVu" +
  "//vNva/sNeK2u2bO/DkPD3fWmWfc/vebc/xRAvLJOYRwBNm9O6VoNyA+Pu7hB//53sS38laDf1amdOlbbrrui8kfnXJyp3ze1cUX" +
  "9fzyi0+vH351nmuwqFx5+aUBa3DLlq29rux/1NTghRec9+bY0TnWYGEqUaLEhRec98Xkjy6+qOdhfaALevZ4Y8zLwd/CRkdHP/TA" +
  "PXf+49YDvh4XF/fq6OdvuH5YkBr8Q8uWzd+b+FZ+9nxkZORNN1w7ZdIHPc49Ow81+Keajeh12cVTp3xyfo+/eW0/CiZ2KBRq26bV" +
  "B+++ndvfDjWqVxs3dvSA/n1yOw//9egDzzz9hBoEQQhHg6ioqPLlygYZ+etvvxXhdh7foP4nH00MuCZqQJUrV3p19HO3jbgpbx9+" +
  "lioV/9IL/3n04fvKlilT7J733lf2uu/eO4PU4Nq16y7tddXKlauOmhp87JH7fz98K2dhhbptsbGxjz58320jbjp8NfivRx8Icnz4" +
  "Afr363P98Kv/+Gd8fNy4N0Z3OqlDHrahUsWE1197MS5Px59XrVrl3f++ee2wIbmq0GzEx8c98fjDDz1wT37akiKf2KFQqMOJ7V5/" +
  "9cUKFcrn5b1mePgdt9964w3XBh//9FP/uvCC8zyzIAjhKNGubeuAbxAXLVpSVBvZvn3b/44fW6N6tcNx54MH9Xv6qZG5fYtZtWqV" +
  "dyeM63L6KcXxSe971RX33vOPICOXLlve64r+GzZuOjpm+0kdT3zkofuCHwgaVshF+P8m5NVDBxb43Xbs0P7Rh+/L80Gww68d2r59" +
  "21AoFBER8cyoJ5o2aZznLalRvdrfb70ht7dqeHyD9yaOa9z4hALfM5ddetHzzzyVh07mSJjYoVCoSZNGL7/4n5iY6PzcyfBhQ/r0" +
  "vjzIyCGD+3c7o4snFAQhHCXCwsIC/oZOTU39aeasItnI5s2avPzC0/Hxh3FJm7POPGPkYw8Gf69cuXKlcWNH161Tuzg+6f379bn7" +
  "ztuCjJw9Z+4VvQdsTUw8OmZ7hfLln3j84WLxWdBNNwxv3aplwX7v/37ikfx8sBYeHv77J2k33Tg8/8dsX3H5pbn6BuvUrjXmtRcr" +
  "JiQcph3epcupuXoF4AiZ2KFQqHy5cs8/82SOa0oFcdcdI1q2bJ79mEoVE669ZoinEgQhHCUiIiL+efftHTu0DzL400lT0tL2FP5G" +
  "li9f7oXnRsUd/gVOz+txztDB/YOMjIqKeuG5p2rWPK44PumDBvb96/lgBzVt+vd9+w9NTt511Ez4zp065rYoiqoQIiLC77n7tgJ8" +
  "9Dx87wetsnvvuXPIoH75356wsLD+/a4MOLhkyZIvvvB0QkKFw7rPe5x7dsBXAI6ciR0KhU7ufFK1alULaPMinnz8kejo7D5p7HXZ" +
  "xbGxMZ5KKEyO34CCFxcXV61alRPbt+t9xWX169cNcpO9e/c+88wLRbK1jz3yQKVKFQvnsW66cfh33/+4YOGi7IfdcfstzZo2KY5P" +
  "/dDBA0YEO1Tvs0lTbhlxR0ZGRsFuwNQpH+fn5j/PnnvZ5X0Lc48FfOe6efOWOXPnr169ZtXqNatWr0nemZySkpKSmrZnT1pUVFR0" +
  "dEzlShWPO65Gy5bNTz2lU6MTGga5z6ZNGp92auevvp52RE2hy3tdXFB3dUbX08uVK7tjR1KOI++/986An8bv2rV74rvvT5s+Y+my" +
  "5UlJO6Ojo6pWqXJSxxOvvPKyOrVrBXkFmPbdjCI8Nv5Ic+xM7D8cd1yNoYP7P33o33fdunUJst/e/+Djn2b+vGbtusTEbenpeyIj" +
  "I+Pj4+Pj4sqULVO3Tu26dWrXrVunSZNGh+k8CBCEQMG8+f6zhx4euXHTr4X/LZzR9fTTTzs54OD09PSPPv5s8pSpK1f+sjVxW2xM" +
  "TOXKlTp16nBBzx4B36n8/pHpJb2uyuYa8S2aN73i8txdJGrV6jVffvnNjB9+Wrt23Y4dSSmpqaVKxZcpXbrGcdVbNG/WonmzTied" +
  "mP3fpAvENVcPuuWm64KMHP/OxHvufejwXUb8qDHr5zlfTP1q2rTvly1fcagxaWl70tL2JCUlLVu+4oupXz3+xKgT27d96MF/Bllp" +
  "8/Jelx6x75vzLzIy8pyzzxz31jvZD2vfvm3P8wNdiOX9Dz6+74FH/rwY8t69e3ftWrl8xco3xo0ffu3Q664dGuQV4NJefU3s4jux" +
  "f/xp1gcffjJr1uzNW7aGhYVVqpjQtm3rnuefe2L7tgHvYeCAq14fO+6gB0fExsae0PD47G8+5X9f3jLiHwccUJOZmb5nT3pi4rbQ" +
  "2tC8eQv++Hq1alXbt2vTvl2b0047JcjFn0AQAkXjpdGvjXv7v0Xy0AEDJhQKzZkzb8Rtd61Zu+7PfZi0c+ey5SteHzOub58rbr/t" +
  "5iAnULVs2fyMrqf/74svDzXg9r/fHHxJ0nXr1j/+76cnff6/Awpzx46kHTuS1qxdN336jFAoFB8fd/aZ3XpddnGLFs0O054cPmxI" +
  "wDX0Xhr92r9GPnWMzO0FCxdN+d+X33//w+YtW7dt2x4TE125cqVWLVt07XLqaaeeXKJEiYN+QpiWmjb+nYlvvDk+m7fL2b9hveCi" +
  "y9+b+FaOn1l17tQhNjamwA/V3r07Zfw7EydN/t+6detTU9MqV67U5bRThg8fmrfFcqd++fWEiR8sXLR427btZcqUbte2zbXDBuf4" +
  "pvl3rVu1yDEIAy5N+cxzLz016tlD/W9mZuaop59LSUnJ8cLrrVu17NrltKlffn0MvtQX94mdkpJy1z0PfPzJpD9/cXVKyuo1aydM" +
  "fP/cv5318IP/LFmyZI73ExcXd0WvS1546dW//lfN42pkf9RARkbGHXfeG/xb27Tp1w8+/OSDDz8JDw9v07rlWWd2K6YnI4AghKP3" +
  "/UFa2sOPPv72+IlF8ugndz6pQYN6QUbOm7eg74CrU1NTD/q/WVlZr415c0dSUsBFIwb0632oIGzRolm7dm0Cbv/06TOuv2lEkHPw" +
  "du9OmfDuBxPe/aDL6accjqXMrx9+9fXXXRNk5L9GPvXS6NeOhbn966+/PfTI459P/t8Bb+Z27dq9cuWqCRPfr5iQMOyaQfv27fvr" +
  "bfP/95Fdu3bfd/8jr7+aw2HYUVFR7dq2+XbadwXbwMOvu+XPH/ivW7f+9bHjvv5m2nsT3ypdulTwu9qzJ/3Wv9/x+eQv/vhKYuK2" +
  "SZ9Pmfrl12NefSHIT0rTJo2yH9CubesWzZvmeD9ffvVtNjX4h9GvjOncqWPnTjmsiDOgf59jMwiL9cTeu3fv1cNunPHDT4ca8Mmn" +
  "nycl7Xz5xf8EueTMRRf1PGgQ5vgDsnnL1qSdO/Ow/VlZWTNnzZ45a7Y3HvBXFpWBorF3797x70w865wLiqoGQ6FQwAsZ79mTft2N" +
  "Iw5Vg3/44MNPJr73YZA7bNeuzaGuNdzr0osCbvzMWbMHDrk2tyuyfPnVt8Ovv7Vgd+ONN1wbpAazsrLuvPv+Y6QGV61ec/FlfQ6o" +
  "wQNsTUy874FHp3834zBtw/czfgzyxrFp08YF+KDr128YOPjagx7+vWbtutfHvBn8rvbv339ADf751ePOu+8PcshxnTq1s18cMsh1" +
  "RzMzsx546LGAm/2fAOdCn9i+rTO7itfEDoVCzz3/cjY1+Lvp380Y/cqYIPdWp3atg17gJMdZXblSxfLly5kGIAjhaBARUaJataqt" +
  "W7csqjX6o6KiTju1c5CRr7w6ZlOw8xsff2JUwCN5zuze9WD7JKLbGacHufmOHUk33DgiMzOzyJ/HW266bviwnFdIz8jIuPHm2975" +
  "77vHwtxOTt7Vp+/gzZu3FO1mZGVlbdqY87xtUL9eAT7oPfc+tH37jkP97xe5+Vhs0uf/O2gN/pHcc+bOz/l3fHh4NktGlShRomuX" +
  "03K8k2+nfbd+/YaAm/3z7Lnbtm3PcVj3g70CcMRO7C1bto5+NVDpPf/iK0HWMQqFQid3OumvX0xKyqF1IyMjn/3Pv6tWrWImgCCE" +
  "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" +
  "Xn42yKkvR7f9+/cPG35TPleCTU1NHTj42rWFcj3Po8nSZct7XnR5kIO6OdYm9sJFi4dcfd2ePfkK0Wefe+mNN98u6hrMGnHbXQUS" +
  "5yAIgYL5zfTRx5/9rcfF/37qmdzG0uGwbPmKc8+7eMLEgjyzYvPmLQMHX/vIY09kZWXl4ea7du0ePHT4P+68t5guuzJ5ytTb77gn" +
  "4Oeibdu0euWlZ2Jjj/VrJW/fvqP/oGF5fuucmLjtqv5D586d7xUmD377bfMll1315KhnfX5iYh9gxg8/9RswNG9XysnKynrksSee" +
  "HPVskT8FAwcP++jjz8xGEIRQxPbt2zfr5zmPPPbEyad2u/nWf/yyavWRs227d6f84857L7rkyu++/yGfd5WcvOvJUc+eceZ533w7" +
  "PZ93NWHi+126/u2Z514qjiuvvP/Bx/c98GjAwe3bt33phf/ExEQf4z8ja9euO++Cyz6f/L/c3nD69Bk9L7pcDebzBerZ514648zz" +
  "3h4/sWCzcMPGTW+OGz9oyPDRr4wxsYvjxJ7185yeF10+/bsZuX3ee/cd/MqrY4twy9PT09948+3uZ52f242HY4RVRuGwyMrK2rdv" +
  "3969Gbt27UpK2rll69YNGzetWb120ZKlCxcuLoQVXPJj3vyFffsPrV+/7mWXXNitW9ca1avl6t3kzFmzP/zo008/+7xAzjn53c7k" +
  "5KdGPfvCi6O7d+va49xzOpzYLrefpKWkpPz446wvv/72q6+/LeT9+ea48fHxcbfefH2QwR07tH/h2VFDh92Qfmyf/7Z7d8rw62/t" +
  "3Lnj1UMGBlnjft68BS+Nfm3ylKlefArEpk2/3v3PB57499M9epxzztndW7dqERERkds72b9//6rVa+bPXzh33oIff5q5cuUqO7a4" +
  "T+xNm37tN+Dqs848Y+iQAc2aNsl+8G+/bR7zxltj33g7V69mI267a8zYcU2bNmnatFHTxo1q166Vh7n3xwxcuGjxp59N/uDDT5wf" +
  "C9kISyhf1l4AslGvXt1WLZs3bnRCnTq1qlapUqFC+ZiYmOjoqKysrPT09F27dm/evGXjpl+XLV+xaNGSmbNmH9bFaX4XGRnZsmXz" +
  "po0bNWzY4LjjalSqVLFcubIx0TFRUZGZmZmpaWlpqWlbExM3bty0YcOmZctXzF+waPXqNXk7bJUjYQae1PHEE9u3rVu3dtmyZcuV" +
  "LRMKhVJSUzdv3rJ69Zo5c+d/8+10sXFYxcXFtWndsnGjhscf36BataqVK1UsXaZ0THR0ZGRkRkZGWlpaampaWlra9h1Jmzb9un7D" +
  "xo0bNq5dv2Hx4iVFe2q0iX1YNTy+QZcup7Zs0ax+vbrly5cvWbJkRkZGcnLymjVrFyxcPG369zN++DHgSdTZiIiIqHlcjTp1atWq" +
  "Vata1coJCQkJCRUSKlQoU6Z0VHRUdFR0VFRUWFho3759qWlpyTuTE7dt27Bh05o1axctXjp7zlxr54IgBAAA4JCcQwgAACAIAQAA" +
  "EIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAI" +
  "AQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAA" +
  "AAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAACEK7AAAA" +
  "QBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAg" +
  "BAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIA" +
  "ACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAAAQ" +
  "hAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgB" +
  "AAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAA" +
  "CEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCE" +
  "AAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAA" +
  "AAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACC" +
  "EAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEA" +
  "AACCEAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAA" +
  "QQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAE" +
  "AABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAAgCAEAABAEAIAACAIAQAAEIQAAAAIQgAAAAQhAAAAghAAAABBCAAA" +
  "gCAEAABAEAIAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQ" +
  "AgAAIAgBAAAQhAAAAAhCAAAABCEAAACCEAAAAEEIAACAIAQAAEAQAgAAIAgBAAAQhAAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEA" +
  "ABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAgCAEAABCEAAAACEIAAAAEIQAAAIIQAAAAQQgAAIAgBAAAQBACAAAg" +
  "CAEAABCEAAAACEIAAABBCAAAgCAEAABAEAIAACAIAQAAONr8H5Pw+0NInrJVAAAAAElFTkSuQmCC";

function placeholderBytes(): Uint8Array {
  const binary = atob(PLACEHOLDER_PNG_BASE64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function placeholderResponse(): NextResponse {
  const bytes = placeholderBytes();
  const headers = new Headers();
  headers.set("Content-Type", "image/png");
  headers.set("Content-Length", bytes.byteLength.toString());
  // Short cache only: a refreshed upstream URL should win quickly.
  headers.set("Cache-Control", "public, max-age=86400");
  headers.set("Access-Control-Allow-Origin", "*");
  return new NextResponse(bytes, { status: 200, headers });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get("url");

  if (!imageUrl) {
    return new NextResponse("Missing 'url' parameter", { status: 400 });
  }

  // Validate the URL is from an allowed host
  if (!isAllowedHost(imageUrl)) {
    return new NextResponse("Host not allowed", { status: 403 });
  }

  try {
    const resp = await fetchWithTimeout(imageUrl);

    if (!resp.ok) {
      // Expired Notion signature or dead upstream: serve the placeholder
      // instead of a 502 so readers and previews never see a broken image.
      return placeholderResponse();
    }

    const contentType = resp.headers.get("content-type") || "image/jpeg";
    
    // Only serve image content types
    if (!contentType.startsWith("image/")) {
      return placeholderResponse();
    }

    const arrayBuffer = await resp.arrayBuffer();

    // Cache for 1 year (Notion images are immutable once uploaded)
    const headers = new Headers();
    headers.set("Content-Type", contentType);
    headers.set("Content-Length", arrayBuffer.byteLength.toString());
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("Access-Control-Allow-Origin", "*");

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("[image-proxy] Error fetching image:", error);
    return placeholderResponse();
  }
}

export async function HEAD(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get("url");

  if (!imageUrl || !isAllowedHost(imageUrl)) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const resp = await fetchWithTimeout(imageUrl, 5000);
    
    if (!resp.ok || !resp.headers.get("content-type")?.startsWith("image/")) {
      const bytes = placeholderBytes();
      const headers = new Headers();
      headers.set("Content-Type", "image/png");
      headers.set("Content-Length", bytes.byteLength.toString());
      headers.set("Cache-Control", "public, max-age=86400");
      headers.set("Access-Control-Allow-Origin", "*");
      return new NextResponse(null, { status: 200, headers });
    }

    const headers = new Headers();
    headers.set("Content-Type", resp.headers.get("content-type") || "image/jpeg");
    headers.set("Content-Length", resp.headers.get("content-length") || "0");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("Access-Control-Allow-Origin", "*");

    return new NextResponse(null, { status: 200, headers });
  } catch {
    const bytes = placeholderBytes();
    const headers = new Headers();
    headers.set("Content-Type", "image/png");
    headers.set("Content-Length", bytes.byteLength.toString());
    headers.set("Cache-Control", "public, max-age=86400");
    headers.set("Access-Control-Allow-Origin", "*");
    return new NextResponse(null, { status: 200, headers });
  }
}
