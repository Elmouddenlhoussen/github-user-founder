const elements = {
    form: document.getElementById('searchForm'),
    input: document.getElementById('username'),
    searchBtn: document.getElementById('searchButton'),
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    profile: document.getElementById('profile'),
    avatar: document.getElementById('avatar'),
    name: document.getElementById('name'),
    bio: document.getElementById('bio'),
    location: document.getElementById('location'),
    reposCount: document.getElementById('public_repos'),
    followers: document.getElementById('followers'),
    following: document.getElementById('following'),
    profileLink: document.getElementById('profileLink'),
    followBtn: document.getElementById('followBtn'),
    reposList: document.getElementById('reposList')
};

const API_BASE = 'https://api.github.com';
const MAX_REPOS = 8;

function toggleLoading(show) {
    elements.loading.classList.toggle('hidden', !show);
    elements.loading.setAttribute('aria-hidden', !show);
    elements.searchBtn.disabled = show;
    
    if (show) {
        elements.searchBtn.textContent = 'Searching...';
    } else {
        elements.searchBtn.textContent = 'Search';
    }
}

function displayError(message) {
    elements.error.textContent = message;
    elements.error.classList.remove('hidden');
    elements.profile.classList.add('hidden');
}

function hideError() {
    elements.error.textContent = '';
    elements.error.classList.add('hidden');
}

function updateProfile(user) {
    const { avatar_url, login, name, bio, location, public_repos, followers, following, html_url } = user;
    
    elements.avatar.src = avatar_url;
    elements.avatar.alt = `${login}'s avatar`;
    elements.name.textContent = name || login;
    elements.bio.textContent = bio || 'No bio available';
    elements.location.textContent = location || 'Not specified';
    elements.reposCount.textContent = public_repos || 0;
    elements.followers.textContent = followers || 0;
    elements.following.textContent = following || 0;
    elements.profileLink.href = html_url;
    elements.followBtn.href = html_url;
    
    elements.profile.classList.remove('hidden');
    hideError();
}

function createRepoCard(repo) {
    const { html_url, name, description, stargazers_count, forks_count, language } = repo;
    
    const article = document.createElement('article');
    article.className = 'repo-card';
    article.setAttribute('role', 'listitem');
    
    const link = document.createElement('a');
    link.href = html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = name;
    
    const desc = document.createElement('p');
    desc.textContent = description || 'No description provided';
    desc.style.margin = '0.5rem 0 0';
    desc.style.color = 'var(--text-secondary)';
    desc.style.fontSize = '0.9rem';
    desc.style.lineHeight = '1.5';
    
    const meta = document.createElement('div');
    meta.className = 'repo-meta';
    
    const stars = stargazers_count || 0;
    const forks = forks_count || 0;
    const lang = language || 'Unknown';
    
    meta.innerHTML = `
        <span>★ ${stars.toLocaleString()}</span>
        <span>Forks: ${forks.toLocaleString()}</span>
        ${language ? `<span>${lang}</span>` : ''}
    `;
    
    article.append(link, desc, meta);
    return article;
}

function displayRepos(repos) {
    elements.reposList.innerHTML = '';
    
    if (!repos?.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No public repositories found';
        empty.style.color = 'var(--text-secondary)';
        empty.style.textAlign = 'center';
        empty.style.padding = '2rem';
        elements.reposList.appendChild(empty);
        return;
    }
    
    const topRepos = repos
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, MAX_REPOS);
    
    const fragment = document.createDocumentFragment();
    topRepos.forEach(repo => fragment.appendChild(createRepoCard(repo)));
    elements.reposList.appendChild(fragment);
}

async function fetchFromGitHub(endpoint) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: {
            'Accept': 'application/vnd.github.v3+json'
        }
    });
    
    if (!response.ok) {
        const error = new Error(`GitHub API error: ${response.status}`);
        error.status = response.status;
        throw error;
    }
    
    return response.json();
}

async function searchGitHubUser(username) {
    toggleLoading(true);
    
    try {
        hideError();
        
        const user = await fetchFromGitHub(`/users/${encodeURIComponent(username)}`);
        updateProfile(user);
        
        const repos = await fetchFromGitHub(`/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`);
        displayRepos(repos);
        
    } catch (error) {
        const status = error?.status;
        
        switch (status) {
            case 404:
                displayError('User not found. Please check the username and try again.');
                break;
            case 403:
                displayError('Rate limit exceeded. Please wait a moment before trying again.');
                break;
            case 500:
            case 502:
            case 503:
                displayError('GitHub is experiencing issues. Please try again later.');
                break;
            default:
                displayError('Something went wrong. Please check your connection and try again.');
        }
        
        console.error('Search error:', error);
    } finally {
        toggleLoading(false);
    }
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    const username = elements.input.value.trim();
    
    if (!username) {
        displayError('Please enter a GitHub username');
        return;
    }
    
    if (username.length > 39) {
        displayError('Username is too long. GitHub usernames are max 39 characters.');
        return;
    }
    
    searchGitHubUser(username);
}

elements.form.addEventListener('submit', handleFormSubmit);

elements.input.addEventListener('input', () => {
    if (elements.error.textContent && elements.input.value.trim()) {
        hideError();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement !== elements.input) {
        event.preventDefault();
        elements.input.focus();
    }
});